"""Two mannequins for the motion tracking demo (/demo).

"You" replays the patient's recorded movement: the web viewer drives its bones
from MediaPipe world landmarks. "Coach" is a see-through ghost that plays the
correct form of the two star exercises (single-leg half squat, plank shoulder
taps). Both share one rig whose joints sit where MediaPipe puts its points.

The coach clips are built by forward kinematics from the rig's own bone
lengths (with two-bone IK for planted feet and hands), so contacts do not
slide. Every frame is keyed. The same frames are written as MediaPipe-style
landmarks to public/models/coach-landmarks.json, and scripts/coach.test.mjs
runs them through the app's analysers: the coach must pass its own rules.

Run in Blender 4.2, through the Blender MCP server or headless:
  blender --background --python blender/mannequin.py -- --all
Writes public/models/mannequin-you.glb, public/models/mannequin-coach.glb,
public/models/coach-landmarks.json and blender/mannequin.blend.
"""

import json
import math
import os
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
MODELS = os.path.join(REPO, "public", "models")
BLEND = os.path.join(HERE, "mannequin.blend")
FPS = 30

# ---------------------------------------------------------------------------
# Rig. Rest pose in metres. Blender world: Z up, the mannequin faces -Y, its
# left side is +X (so in a front view its left appears on the image right, as
# in MediaPipe's unmirrored image).

SIGN = {"L": 1, "R": -1}


def _bones():
    b = [
        ("hips", (0, 0, 0.95), (0, 0, 1.05), None, False),
        ("spine", (0, 0, 1.05), (0, 0, 1.42), "hips", True),
        ("neck", (0, 0, 1.42), (0, 0, 1.52), "spine", True),
        ("head", (0, 0, 1.52), (0, 0, 1.72), "neck", True),
    ]
    for s, x in SIGN.items():
        b += [
            (f"clavicle_{s}", (0.02 * x, 0, 1.40), (0.19 * x, 0, 1.42), "spine", False),
            (f"upperarm_{s}", (0.19 * x, 0, 1.42), (0.215 * x, 0, 1.14), f"clavicle_{s}", True),
            (f"forearm_{s}", (0.215 * x, 0, 1.14), (0.24 * x, 0, 0.89), f"upperarm_{s}", True),
            (f"hand_{s}", (0.24 * x, 0, 0.89), (0.25 * x, 0, 0.71), f"forearm_{s}", True),
            (f"thigh_{s}", (0.095 * x, 0, 0.93), (0.10 * x, 0, 0.50), "hips", False),
            (f"shin_{s}", (0.10 * x, 0, 0.50), (0.10 * x, 0, 0.08), f"thigh_{s}", True),
            (f"foot_{s}", (0.10 * x, 0, 0.08), (0.10 * x, -0.16, 0.02), f"shin_{s}", True),
        ]
    return b


BONES = _bones()
HEAD = {n: Vector(h) for n, h, _t, _p, _c in BONES}
TAIL = {n: Vector(t) for n, _h, t, _p, _c in BONES}
LEN = {n: (TAIL[n] - HEAD[n]).length for n in HEAD}


def _rigid_points():
    """MediaPipe pose landmark id -> (bone, rest position). Points ride rigidly on their bone."""
    r = {0: ("head", (0, -0.103, 1.615))}
    for s, x in SIGN.items():
        o = 0 if s == "L" else 1  # MediaPipe left = the person's left = our L
        r[1 + 3 * o] = ("head", (0.016 * x, -0.088, 1.645))  # eye inner
        r[2 + 3 * o] = ("head", (0.034 * x, -0.084, 1.648))  # eye
        r[3 + 3 * o] = ("head", (0.050 * x, -0.074, 1.645))  # eye outer
        r[7 + o] = ("head", (0.080 * x, -0.005, 1.615))  # ear
        r[9 + o] = ("head", (0.022 * x, -0.094, 1.575))  # mouth corner
        r[11 + o] = (f"upperarm_{s}", HEAD[f"upperarm_{s}"])  # shoulder
        r[13 + o] = (f"forearm_{s}", HEAD[f"forearm_{s}"])  # elbow
        r[15 + o] = (f"hand_{s}", HEAD[f"hand_{s}"])  # wrist
        r[17 + o] = (f"hand_{s}", (0.245 * x, 0.025, 0.755))  # pinky
        r[19 + o] = (f"hand_{s}", (0.25 * x, -0.012, 0.715))  # index fingertip
        r[21 + o] = (f"hand_{s}", (0.238 * x, -0.035, 0.80))  # thumb
        r[23 + o] = (f"thigh_{s}", HEAD[f"thigh_{s}"])  # hip
        r[25 + o] = (f"shin_{s}", HEAD[f"shin_{s}"])  # knee
        r[27 + o] = (f"foot_{s}", HEAD[f"foot_{s}"])  # ankle
        r[29 + o] = (f"foot_{s}", (0.10 * x, 0.055, 0.015))  # heel
        r[31 + o] = (f"foot_{s}", TAIL[f"foot_{s}"])  # foot index (toes)
    return {i: (b, Vector(p)) for i, (b, p) in r.items()}


RIGID = _rigid_points()
TOE_TIP = {s: Vector((0.10 * x, -0.168, 0.036)) for s, x in SIGN.items()}  # front of the foot mesh

# ---------------------------------------------------------------------------
# Body: an artist's mannequin made of rigid pieces. Every piece is weighted
# 100% to one bone, so nothing stretches when the web viewer poses it.


def _revolve(profile, segs, ax=1.0, ay=1.0):
    verts, faces, rings = [], [], []
    for z, r in profile:
        if r < 1e-9:
            rings.append([len(verts)])
            verts.append(Vector((0, 0, z)))
        else:
            ring = []
            for k in range(segs):
                a = 2 * math.pi * k / segs
                ring.append(len(verts))
                verts.append(Vector((r * math.cos(a) * ax, r * math.sin(a) * ay, z)))
            rings.append(ring)
    for A, B in zip(rings, rings[1:]):
        if len(A) == 1:
            faces += [(A[0], B[(k + 1) % segs], B[k]) for k in range(segs)]
        elif len(B) == 1:
            faces += [(A[k], A[(k + 1) % segs], B[0]) for k in range(segs)]
        else:
            faces += [(A[k], A[(k + 1) % segs], B[(k + 1) % segs], B[k]) for k in range(segs)]
    return verts, faces


def _ellipsoid_profile(c, rings):
    out = []
    for i in range(rings + 1):
        phi = -math.pi / 2 + math.pi * i / rings
        out.append((c * math.sin(phi), math.cos(phi)))
    return out


def _capsule_profile(length, r0, r1, h=6):
    out = []
    for i in range(h + 1):
        phi = -math.pi / 2 + (math.pi / 2) * i / h
        out.append((r0 * math.sin(phi), r0 * math.cos(phi)))
    for i in range(h + 1):
        phi = (math.pi / 2) * i / h
        out.append((length + r1 * math.sin(phi), r1 * math.cos(phi)))
    return out


def _frame(z, xref=None):
    """3x3 matrix whose columns are x, y, z with z along `z` and x towards `xref`."""
    z = Vector(z).normalized()
    xr = Vector(xref) if xref is not None else (Vector((1, 0, 0)) if abs(z.x) < 0.9 else Vector((0, 1, 0)))
    x = (xr - z * xr.dot(z)).normalized()
    return Matrix((x, z.cross(x), z)).transposed()


class Parts:
    BODY, JOINT = 0, 1

    def __init__(self):
        self.verts, self.faces, self.mats, self.groups = [], [], [], []

    def add(self, bone, mat, verts, faces, M, zmin=None):
        base = len(self.verts)
        for v in verts:
            w = M @ v
            if zmin is not None:
                w.z = max(w.z, zmin)
            self.verts.append(w)
        self.groups += [bone] * len(verts)
        self.faces += [tuple(base + i for i in f) for f in faces]
        self.mats += [mat] * len(faces)

    def ellipsoid(self, bone, mat, center, radii, axis=(0, 0, 1), xref=None, segs=24, rings=14, zmin=None):
        a, b, c = radii
        v, f = _revolve(_ellipsoid_profile(c, rings), segs, a, b)
        M = Matrix.Translation(Vector(center)) @ _frame(axis, xref).to_4x4()
        self.add(bone, mat, v, f, M, zmin)

    def sphere(self, bone, mat, center, r):
        self.ellipsoid(bone, mat, center, (r, r, r), segs=20, rings=12)

    def capsule(self, bone, mat, p0, p1, r0, r1):
        p0, p1 = Vector(p0), Vector(p1)
        v, f = _revolve(_capsule_profile((p1 - p0).length, r0, r1), 20)
        self.add(bone, mat, v, f, Matrix.Translation(p0) @ _frame(p1 - p0).to_4x4())


def body_parts():
    P = Parts()
    B, J = Parts.BODY, Parts.JOINT
    P.ellipsoid("hips", B, (0, 0.005, 0.975), (0.155, 0.10, 0.10))
    P.sphere("spine", J, (0, 0, 1.065), 0.085)  # waist
    P.ellipsoid("spine", B, (0, 0, 1.135), (0.125, 0.085, 0.075))  # abdomen
    P.ellipsoid("spine", B, (0, 0, 1.295), (0.152, 0.098, 0.145))  # chest
    P.capsule("neck", B, (0, 0, 1.43), (0, 0, 1.52), 0.045, 0.042)
    P.ellipsoid("head", B, (0, -0.008, 1.615), (0.078, 0.095, 0.11))
    for s, x in SIGN.items():
        sh, el = HEAD[f"upperarm_{s}"], HEAD[f"forearm_{s}"]
        wr, tip = HEAD[f"hand_{s}"], TAIL[f"hand_{s}"]
        P.sphere(f"upperarm_{s}", J, sh, 0.052)
        P.capsule(f"upperarm_{s}", B, sh.lerp(el, 0.12), el.lerp(sh, 0.10), 0.042, 0.035)
        P.sphere(f"forearm_{s}", J, el, 0.036)
        P.capsule(f"forearm_{s}", B, el.lerp(wr, 0.12), wr.lerp(el, 0.08), 0.034, 0.026)
        P.sphere(f"hand_{s}", J, wr, 0.023)
        # Mitten hand: thin across the palm, palm towards the thigh at rest.
        P.ellipsoid(f"hand_{s}", B, wr.lerp(tip, 0.5), (0.02, 0.045, 0.09), axis=tip - wr, xref=(-x, 0, 0))
        hp, kn, an = HEAD[f"thigh_{s}"], HEAD[f"shin_{s}"], HEAD[f"foot_{s}"]
        P.sphere(f"thigh_{s}", J, hp, 0.066)
        P.capsule(f"thigh_{s}", B, hp.lerp(kn, 0.10), kn.lerp(hp, 0.08), 0.068, 0.049)
        P.sphere(f"shin_{s}", J, kn, 0.048)
        P.capsule(f"shin_{s}", B, kn.lerp(an, 0.09), an.lerp(kn, 0.07), 0.046, 0.032)
        P.sphere(f"foot_{s}", J, an, 0.034)
        P.ellipsoid(f"foot_{s}", B, (0.10 * x, -0.05, 0.036), (0.045, 0.118, 0.042), zmin=0.0)  # flat sole at z=0
    return P


def _srgb(hex_color):
    def lin(c):
        c /= 255
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

    h = hex_color.lstrip("#")
    return tuple(lin(int(h[i : i + 2], 16)) for i in (0, 2, 4))


def _socket(node, *names):
    for n in names:
        s = node.inputs.get(n)
        if s is not None:
            return s
    raise KeyError(names)


def material(name, hex_color, roughness=0.6, alpha=1.0, emission=0.0):
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    col = _srgb(hex_color)
    _socket(bsdf, "Base Color").default_value = (*col, 1)
    _socket(bsdf, "Roughness").default_value = roughness
    _socket(bsdf, "Alpha").default_value = alpha
    if emission:
        _socket(bsdf, "Emission Color", "Emission").default_value = (*col, 1)
        _socket(bsdf, "Emission Strength").default_value = emission
    mat.diffuse_color = (*col, alpha)
    if alpha < 1:
        # One see-through surface, nearest layer only, so joints don't show darker seams.
        for attr, val in (("surface_render_method", "BLENDED"), ("blend_method", "BLEND")):
            try:
                setattr(mat, attr, val)
            except (AttributeError, TypeError):
                pass
        for attr in ("use_transparency_overlap", "show_transparent_back"):
            if hasattr(mat, attr):
                setattr(mat, attr, False)
        mat.use_backface_culling = True
    return mat


def build_mannequin(name, mats):
    scene = bpy.context.scene
    arm_data = bpy.data.armatures.new(f"{name}Rig")
    arm = bpy.data.objects.new(name, arm_data)
    scene.collection.objects.link(arm)
    vl = bpy.context.view_layer
    for o in vl.objects:
        o.select_set(False)
    vl.objects.active = arm
    arm.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    for n, h, t, _p, _c in BONES:
        eb = arm_data.edit_bones.new(n)
        eb.head, eb.tail, eb.roll = h, t, 0.0
    for n, _h, _t, parent, conn in BONES:
        if parent:
            eb = arm_data.edit_bones[n]
            eb.parent = arm_data.edit_bones[parent]
            eb.use_connect = conn
    bpy.ops.object.mode_set(mode="OBJECT")
    arm_data.display_type = "STICK"

    parts = body_parts()
    me = bpy.data.meshes.new(f"{name}Mesh")
    me.from_pydata([tuple(v) for v in parts.verts], [], parts.faces)
    for m in mats:
        me.materials.append(m)
    for poly, mi in zip(me.polygons, parts.mats):
        poly.material_index = mi
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    body = bpy.data.objects.new(f"{name}Body", me)
    scene.collection.objects.link(body)
    body.parent = arm
    for bname in HEAD:
        body.vertex_groups.new(name=bname)
    by_bone = {}
    for i, g in enumerate(parts.groups):
        by_bone.setdefault(g, []).append(i)
    for g, idx in by_bone.items():
        body.vertex_groups[g].add(idx, 1.0, "REPLACE")
    mod = body.modifiers.new("Armature", "ARMATURE")
    mod.object = arm
    for pb in arm.pose.bones:
        pb.rotation_mode = "QUATERNION"
    return arm, body


# ---------------------------------------------------------------------------
# Posing by forward kinematics. A pose is a spec:
#   root: (position of the hips bone head, 3x3 rotation)
#   dirs: {bone: world direction}  or  {bone: (direction, rest ref vector, wanted ref vector)}
#         to also fix the twist (hands: palm normal; planted feet: their side axis)
#   ik:   {upper bone: (target for the end of the two-bone chain, pole direction)}
# Bones not named follow their parent. Lengths always stay the rig's own.


def _order(arm):
    out = []

    def walk(b):
        out.append(b)
        for c in b.children:
            walk(c)

    for b in arm.data.bones:
        if b.parent is None:
            walk(b)
    return out


def _frame_rotation(a1, a2, b1, b2):
    def basis(u, v):
        u = Vector(u).normalized()
        v = Vector(v)
        v = (v - u * v.dot(u)).normalized()
        return Matrix((u, v, u.cross(v))).transposed()

    return basis(b1, b2) @ basis(a1, a2).transposed()


def two_bone(a, t, l1, l2, pole):
    a, t, pole = Vector(a), Vector(t), Vector(pole)
    d = t - a
    dist = min(max(d.length, abs(l1 - l2) + 1e-4), l1 + l2 - 1e-6)
    u = d.normalized()
    p = pole - u * pole.dot(u)
    if p.length < 1e-8:
        p = u.orthogonal()
    p.normalize()
    x = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist)
    h = math.sqrt(max(0.0, l1 * l1 - x * x))
    return a + u * x + p * h, a + u * dist


def solve(arm, spec):
    rest = {b.name: b.matrix_local.copy() for b in arm.data.bones}
    dirs = dict(spec.get("dirs", {}))
    ik = spec.get("ik", {})
    posed, basis = {}, {}
    for b in _order(arm):
        R = rest[b.name]
        if b.parent:
            C = posed[b.parent.name] @ rest[b.parent.name].inverted() @ R
        else:
            C = R.copy()
        if b.name in ik:
            target, pole = ik[b.name]
            child = next(c for c in b.children if c.use_connect)
            k, end = two_bone(C.translation, target, b.length, child.length, pole)
            dirs[b.name] = (k - C.translation).normalized()
            dirs[child.name] = (end - k).normalized()
        if b.parent is None and "root" in spec:
            pos, rot3 = spec["root"]
            M = Matrix.Translation(Vector(pos)) @ (rot3 @ R.to_3x3()).to_4x4()
        elif b.name in dirs:
            d = dirs[b.name]
            if isinstance(d, tuple):
                d, ref_rest, ref_now = d
                rot = _frame_rotation(R.col[1].xyz, ref_rest, d, ref_now) @ R.to_3x3()
            else:
                c = C.to_3x3().col[1].normalized()
                rot = c.rotation_difference(Vector(d).normalized()).to_matrix() @ C.to_3x3()
            M = Matrix.Translation(C.translation) @ rot.to_4x4()
        else:
            M = C
        posed[b.name] = M
        basis[b.name] = C.inverted() @ M
    return posed, basis


def point(posed, rest, bone, p):
    return posed[bone] @ rest[bone].inverted() @ Vector(p)


def landmarks(posed, rest):
    return [point(posed, rest, *RIGID[i]) for i in range(33)]


def _ease(u):
    u = min(1.0, max(0.0, u))
    return 0.5 - 0.5 * math.cos(math.pi * u)


def _rx(a):
    return Matrix.Rotation(a, 3, "X")


def _ry(a):
    return Matrix.Rotation(a, 3, "Y")


def _dir(x, y, z):
    return Vector((x, y, z)).normalized()


# ---------------------------------------------------------------------------
# Clip 1: single-leg half squat on the right leg, about 65 degrees of knee bend.
# Correct form: knee tracks over the toes, hips level, trunk upright in the
# frontal plane (it may hinge forward), standing foot flat and still.

SQUAT_STANCE = "R"


def squat_spec(e, fault=False):
    """e: 0 = standing tall on one leg, 1 = bottom of the rep. fault=True gives the classic
    faulty rep (knee caving in, hip dropping, trunk leaning) used only for sample pictures."""
    st, fr = SQUAT_STANCE, "L" if SQUAT_STANCE == "R" else "R"
    xs = SIGN[st]
    ankle = HEAD[f"foot_{st}"]
    lt, ls = LEN[f"thigh_{st}"], LEN[f"shin_{st}"]
    flex = math.radians(4 + 61 * e)
    reach = math.sqrt(lt * lt + ls * ls + 2 * lt * ls * math.cos(flex))  # hip to ankle
    lat = 0.075 * xs  # pelvis shifted over the standing foot
    back = 0.10 * e  # hips sit back
    hip = Vector((ankle.x + lat, ankle.y + back, ankle.z + math.sqrt(reach**2 - lat**2 - back**2)))
    pitch = math.radians(3 + 15 * e)
    roll = math.radians(9 * e) * SIGN[fr] if fault else 0.0  # free side drops
    rot = _ry(roll) @ _rx(pitch)
    root = hip - rot @ (HEAD[f"thigh_{st}"] - HEAD["hips"])

    trunk = math.radians(4 + 22 * e)
    side_lean = (0.42 * e * xs) if fault else 0.0
    dirs = {
        "spine": _dir(side_lean, -math.sin(trunk), math.cos(trunk)),
        "neck": _dir(side_lean * 0.5, -math.sin(trunk * 0.5), math.cos(trunk * 0.5)),
        "head": _dir(0, -math.sin(trunk * 0.15), math.cos(trunk * 0.15)),
    }
    reach_arm = math.radians(15 + 60 * e)  # arms float forward for balance
    for s, x in SIGN.items():
        dirs[f"upperarm_{s}"] = _dir(0.06 * x, -math.sin(reach_arm), -math.cos(reach_arm))
        a2 = reach_arm + math.radians(12)
        dirs[f"forearm_{s}"] = _dir(0.04 * x, -math.sin(a2), -math.cos(a2))
    # Free leg: thigh a little forward, knee bent so the foot hangs behind.
    tf = math.radians(25 + 10 * e)
    dirs[f"thigh_{fr}"] = _dir(0.02 * SIGN[fr], -math.sin(tf), -math.cos(tf))
    sf = tf - math.radians(95)
    dirs[f"shin_{fr}"] = _dir(0.0, -math.sin(sf), -math.cos(sf))
    dirs[f"foot_{fr}"] = _dir(0.0, -0.35, -1.0)
    # Standing foot stays exactly where it was (direction and twist).
    rest_foot = (TAIL[f"foot_{st}"] - HEAD[f"foot_{st}"]).normalized()
    dirs[f"foot_{st}"] = (rest_foot, Vector((1, 0, 0)), Vector((1, 0, 0)))
    pole = _dir(0.5 * -xs, -1, 0) if fault else _dir(0.15 * xs, -1, 0)  # knee forward, a touch outward
    return {"root": (root, rot), "dirs": dirs, "ik": {f"thigh_{st}": (ankle, pole)}}


def squat_curve(n=100):
    out = []
    for i in range(n):
        if i < 8:
            s = 0.0
        elif i < 44:
            s = _ease((i - 8) / 36)
        elif i < 54:
            s = 1.0
        elif i < 90:
            s = 1 - _ease((i - 54) / 36)
        else:
            s = 0.0
        out.append(s)
    return out


# ---------------------------------------------------------------------------
# Clip 2: high plank, right hand taps the left shoulder, then left taps right.
# Correct form: body in one line, hips level and still, support hand planted.

WRIST_FLOOR = 0.024  # wrist height with the palm flat (wrist ball 2.3 cm, palm 2 cm each side)


def plank_spec(gamma, root):
    rot = _rx(gamma)
    body = rot @ Vector((0, 0, -1))
    dirs = {}
    for s, x in SIGN.items():
        leg = (body + Vector((0.07 * x, 0, 0))).normalized()  # feet a little apart
        dirs[f"thigh_{s}"] = leg
        dirs[f"shin_{s}"] = leg
        dirs[f"upperarm_{s}"] = Vector((0, 0, -1))
        dirs[f"forearm_{s}"] = Vector((0, 0, -1))
        dirs[f"hand_{s}"] = (Vector((0, -1, 0)), Vector((-x, 0, 0)), Vector((0, 0, -1)))
    return {"root": (Vector(root), rot), "dirs": dirs}


def solve_plank(arm):
    """Body tilt that puts the toes on the floor and the arms straight under the shoulders."""
    rest = {b.name: b.matrix_local.copy() for b in arm.data.bones}
    arm_len = LEN["upperarm_L"] + LEN["forearm_L"]

    def measure(g):
        posed, _ = solve(arm, plank_spec(g, HEAD["hips"]))
        toe = min((point(posed, rest, f"foot_{s}", TOE_TIP[s]) for s in SIGN), key=lambda v: v.z)
        return posed, toe

    def residual(g):
        posed, toe = measure(g)
        return posed["upperarm_L"].translation.z - toe.z - (WRIST_FLOOR + arm_len)

    lo, hi = math.radians(50), math.radians(89)
    for _ in range(60):
        m = (lo + hi) / 2
        if residual(m) > 0:
            lo = m
        else:
            hi = m
    g = (lo + hi) / 2
    posed, toe = measure(g)
    shoulder_y = posed["upperarm_L"].translation.y
    root = HEAD["hips"] + Vector((0, -(shoulder_y + toe.y) / 2, -toe.z))
    return g, root


def taps_curve():
    out = [(None, 0.0)] * 12
    for side in ("R", "L"):
        out += [(side, _ease(k / 15)) for k in range(16)]
        out += [(side, 1.0)] * 8
        out += [(side, 1 - _ease(k / 15)) for k in range(16)]
        out += [(None, 0.0)] * 8
    return out


def taps_specs(arm, fault=False):
    """fault=True rocks the pelvis about the body's long axis during each tap (sample only)."""
    gamma, root = solve_plank(arm)
    base = plank_spec(gamma, root)
    posed, _ = solve(arm, base)
    shoulder = {s: posed[f"upperarm_{s}"].translation.copy() for s in SIGN}
    long_axis = base["root"][1] @ Vector((0, 0, 1))
    specs = []
    for side, u in taps_curve():
        spec = {"root": base["root"], "dirs": dict(base["dirs"])}
        if fault and side and u > 0:
            roll = math.radians(15) * u * SIGN[side]  # the hip on the lifted hand's side drops
            spec["root"] = (base["root"][0], Matrix.Rotation(roll, 3, long_axis) @ base["root"][1])
            spec["dirs"]["spine"] = (long_axis, Vector((1, 0, 0)), Vector((1, 0, 0)))  # shoulders stay level
        if side and u > 0:
            other = "L" if side == "R" else "R"
            xs, xo = SIGN[side], SIGN[other]
            reach = LEN[f"upperarm_{side}"] + LEN[f"forearm_{side}"]
            w0 = shoulder[side] - Vector((0, 0, reach))
            # Fingertip on the front of the other shoulder ball (7 cm from its centre), reached
            # from below and towards the head so the hand stays clear of the chest.
            tip = shoulder[other] + _dir(-0.6 * xo, -1.0, -1.0) * 0.07
            hand1 = _dir(0.6 * xo, 0.0, 0.4)
            w1 = tip - LEN[f"hand_{side}"] * hand1
            w = w0.lerp(w1, u) + Vector((0, 0, 0.05 * math.sin(math.pi * u)))
            hand = Vector((0, -1, 0)).slerp(hand1, u)
            # Elbow points at the floor, as it points forward when you touch your shoulder standing.
            spec["ik"] = {f"upperarm_{side}": (w, _dir(0.3 * xs, -0.2, -1.0))}
            spec["dirs"][f"hand_{side}"] = (hand, Vector((-xs, 0, 0)), Vector((0, 0, -1)))
        specs.append(spec)
    return specs, math.degrees(gamma)


# ---------------------------------------------------------------------------
# Keying, reading back, export.


def key_clip(arm, name, specs):
    old = bpy.data.actions.get(name)
    if old:
        bpy.data.actions.remove(old)
    act = bpy.data.actions.new(name)
    act.use_fake_user = True
    ad = arm.animation_data or arm.animation_data_create()
    ad.action = act
    root = _order(arm)[0].name
    prev = {}
    for i, spec in enumerate(specs):
        f = i + 1
        _, basis = solve(arm, spec)
        for pb in arm.pose.bones:
            loc, q, _s = basis[pb.name].decompose()
            if pb.name in prev and prev[pb.name].dot(q) < 0:
                q.negate()
            prev[pb.name] = q.copy()
            pb.rotation_quaternion = q
            pb.keyframe_insert("rotation_quaternion", frame=f, group=pb.name)
            if pb.name == root:
                pb.location = loc
                pb.keyframe_insert("location", frame=f, group=pb.name)
    for fc in act.fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = "LINEAR"
    return act


def read_clip(arm, n):
    """Landmarks from the keyed animation as Blender plays it back (not from the solver)."""
    scene = bpy.context.scene
    rest = {b.name: b.matrix_local.copy() for b in arm.data.bones}
    frames = []
    for i in range(n):
        scene.frame_set(i + 1)
        posed = {pb.name: arm.matrix_world @ pb.matrix for pb in arm.pose.bones}
        frames.append(landmarks(posed, rest))
    return frames


def stash(arm, act):
    ad = arm.animation_data
    tr = ad.nla_tracks.new()
    tr.name = act.name
    tr.strips.new(act.name, 1, act)
    tr.mute = True
    ad.action = None


CAMERA = Vector((0, -3.2, 1.0))  # virtual front camera for the image landmarks
FOCAL = 0.5 / math.tan(math.radians(25))  # 50 degree vertical field of view
ASPECT = 16 / 9


def to_mediapipe(pts):
    hc = (pts[23] + pts[24]) / 2
    world, image = [], []
    for p in pts:
        world.append([round(p.x - hc.x, 4), round(-(p.z - hc.z), 4), round(p.y - hc.y, 4)])
        depth = p.y - CAMERA.y
        image.append([
            round(0.5 + p.x / depth * FOCAL / ASPECT, 5),
            round(0.5 - (p.z - CAMERA.z) / depth * FOCAL, 5),
            round(p.y - hc.y, 4),
        ])
    return world, image


def drift(frames, ids, which=None):
    which = range(len(frames)) if which is None else which
    which = list(which)
    worst = 0.0
    for i in ids:
        p0 = frames[which[0]][i]
        for f in which:
            worst = max(worst, (frames[f][i] - p0).length)
    return worst


CLEAR_OF = [("spine", (0, 0, 1.295), (0.152, 0.098, 0.145)),  # chest
            ("spine", (0, 0, 1.135), (0.125, 0.085, 0.075)),  # abdomen
            ("head", (0, -0.008, 1.615), (0.078, 0.095, 0.11))]


def arm_clearance(arm, specs, curve):
    """Smallest ellipsoid score of the tapping arm's centre line against chest, belly and head
    over the whole clip (1 = on the surface, below 1 = inside). The fingertip end is left out:
    it is meant to touch the shoulder."""
    rest = {b.name: b.matrix_local.copy() for b in arm.data.bones}
    best = (9.0, None)
    for i, (side, _u) in enumerate(curve):
        if not side:
            continue
        posed, _ = solve(arm, specs[i])
        for b in (f"upperarm_{side}", f"forearm_{side}", f"hand_{side}"):
            h, t = posed[b].translation, point(posed, rest, b, TAIL[b])
            for k in range(1, 11):
                if b.startswith("hand") and k > 8:
                    continue
                p = h.lerp(t, k / 10)
                for sb, c, r in CLEAR_OF:
                    q = rest[sb] @ posed[sb].inverted() @ p
                    s = math.sqrt(sum(((q[j] - c[j]) / r[j]) ** 2 for j in range(3)))
                    if s < best[0]:
                        best = (s, f"{b} at frame {i + 1}")
    return round(best[0], 3), best[1]


def lowest_point(obj, frame):
    scene = bpy.context.scene
    scene.frame_set(frame)
    dg = bpy.context.evaluated_depsgraph_get()
    ev = obj.evaluated_get(dg)
    me = ev.to_mesh()
    z = min((ev.matrix_world @ v.co).z for v in me.vertices)
    ev.to_mesh_clear()
    return z


def reset_scene():
    for ob in list(bpy.data.objects):
        bpy.data.objects.remove(ob, do_unlink=True)
    for coll in (bpy.data.meshes, bpy.data.armatures, bpy.data.materials, bpy.data.actions,
                 bpy.data.cameras, bpy.data.lights):
        for item in list(coll):
            if item.users == 0 or coll is bpy.data.actions:
                coll.remove(item)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.render.fps = FPS


def build_all():
    reset_scene()
    you_mats = [material("YouBody", "#D9D7D1", 0.55), material("YouJoint", "#E0F030", 0.4)]
    coach_mats = [material("CoachGhost", "#6CF0B0", 0.35, alpha=0.38, emission=0.35),
                  material("CoachGhostJoint", "#6CF0B0", 0.35, alpha=0.55, emission=0.6)]
    you, you_body = build_mannequin("You", you_mats)
    coach, coach_body = build_mannequin("Coach", coach_mats)

    report = {}
    clips = {}
    squat = [squat_spec(s) for s in squat_curve()]
    act = key_clip(coach, "single_leg_half_squat", squat)
    sq_frames = read_clip(coach, len(squat))
    report["squat_lowest_mesh_z"] = [round(lowest_point(coach_body, f), 4) for f in (1, 50)]
    stash(coach, act)
    o = 1 if SQUAT_STANCE == "R" else 0
    report["squat_standing_foot_drift_m"] = round(drift(sq_frames, [27 + o, 29 + o, 31 + o]), 6)
    clips["single_leg_half_squat"] = {"stance": "right" if SQUAT_STANCE == "R" else "left",
                                      "frames": sq_frames}

    tap_specs, gamma = taps_specs(coach)
    act = key_clip(coach, "plank_shoulder_taps", tap_specs)
    tap_frames = read_clip(coach, len(tap_specs))
    report["taps_lowest_mesh_z"] = [round(lowest_point(coach_body, f), 4) for f in (1, 32, 72)]
    stash(coach, act)
    curve = taps_curve()
    r_tap = [i for i, (s, _u) in enumerate(curve) if s == "R"]
    l_tap = [i for i, (s, _u) in enumerate(curve) if s == "L"]
    report["plank_body_tilt_deg"] = round(gamma, 2)
    report["taps_arm_clearance"] = arm_clearance(coach, tap_specs, curve)
    report["taps_feet_drift_m"] = round(drift(tap_frames, range(27, 33)), 6)
    report["taps_left_hand_drift_while_right_taps_m"] = round(drift(tap_frames, [15, 19], r_tap), 6)
    report["taps_right_hand_drift_while_left_taps_m"] = round(drift(tap_frames, [16, 20], l_tap), 6)
    clips["plank_shoulder_taps"] = {"frames": tap_frames}

    os.makedirs(MODELS, exist_ok=True)
    out = {
        "about": ("Coach mannequin clips as MediaPipe pose landmarks (33 points), written by "
                  "blender/mannequin.py from the keyed animation. world: metres, origin at the hip "
                  "centre, x to the image right (the person's left), y down, z away from the camera. "
                  "image: normalised 0..1 from a virtual front camera 3.2 m away, 1.0 m high, 16:9, "
                  "50 degree vertical field of view."),
        "fps": FPS,
        "clips": {},
    }
    for name, clip in clips.items():
        frames = []
        for pts in clip["frames"]:
            w, im = to_mediapipe(pts)
            frames.append({"world": w, "image": im})
        out["clips"][name] = {k: v for k, v in clip.items() if k != "frames"} | {"frames": frames}
    with open(os.path.join(MODELS, "coach-landmarks.json"), "w", encoding="utf-8") as fh:
        json.dump(out, fh, separators=(",", ":"))

    bpy.context.scene.frame_start = 1
    bpy.context.scene.frame_end = max(len(squat), len(tap_specs))
    bpy.context.scene.frame_set(1)
    bpy.ops.wm.save_as_mainfile(filepath=BLEND)
    return report


def write_samples():
    """Faulty sample reps for the replay viewer, made with the solver (not recordings):
    a squat with the knee caving in, hip dropping and trunk leaning, and taps with the hips
    rocking. Written to public/models/sample-reps.json in the same format as the coach clips."""
    arm = bpy.data.objects["You"]
    rest = {b.name: b.matrix_local.copy() for b in arm.data.bones}

    def frames(specs):
        out = []
        for spec in specs:
            posed, _ = solve(arm, spec)
            w, im = to_mediapipe(landmarks(posed, rest))
            out.append({"world": w, "image": im})
        return out

    data = {
        "about": ("Sample reps made in Blender by blender/mannequin.py, not recordings of a person. "
                  "Same format as coach-landmarks.json."),
        "fps": FPS,
        "clips": {
            "single_leg_half_squat": {"stance": "right" if SQUAT_STANCE == "R" else "left",
                                      "frames": frames([squat_spec(s, fault=True) for s in squat_curve()])},
            "plank_shoulder_taps": {"frames": frames(taps_specs(arm, fault=True)[0])},
        },
    }
    with open(os.path.join(MODELS, "sample-reps.json"), "w", encoding="utf-8") as fh:
        json.dump(data, fh, separators=(",", ":"))


def export_glb(arm, path, animations):
    arm.location = (0, 0, 0)  # previews move the rigs apart; the GLB root must sit at the origin
    vl = bpy.context.view_layer
    for o in vl.objects:
        o.select_set(False)
    arm.select_set(True)
    for c in arm.children:
        c.select_set(True)
    vl.objects.active = arm
    kw = dict(filepath=path, export_format="GLB", use_selection=True, export_skins=True,
              export_animations=animations, export_yup=True, export_cameras=False,
              export_lights=False, export_materials="EXPORT")
    if animations:
        kw["export_animation_mode"] = "ACTIONS"
    bpy.ops.export_scene.gltf(**kw)


def export_all():
    export_glb(bpy.data.objects["You"], os.path.join(MODELS, "mannequin-you.glb"), False)
    export_glb(bpy.data.objects["Coach"], os.path.join(MODELS, "mannequin-coach.glb"), True)


# ---------------------------------------------------------------------------
# Preview pictures (floor, lights and camera exist only for these; the GLB
# export takes the selected rig and body only).


def pose_static(arm, spec=None):
    if arm.animation_data:
        arm.animation_data.action = None
    basis = solve(arm, spec)[1] if spec else None
    for pb in arm.pose.bones:
        if basis:
            pb.matrix_basis = basis[pb.name]
        else:
            pb.matrix_basis.identity()


def _look_at(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()


def preview_stage():
    scene = bpy.context.scene
    if "PreviewFloor" not in bpy.data.objects:
        me = bpy.data.meshes.new("PreviewFloor")
        me.from_pydata([(-6, -6, 0), (6, -6, 0), (6, 6, 0), (-6, 6, 0)], [], [(0, 1, 2, 3)])
        floor = bpy.data.objects.new("PreviewFloor", me)
        scene.collection.objects.link(floor)
        me.materials.append(material("PreviewFloorMat", "#17171A", 0.8))
    for name, loc, energy, size in (("PreviewKey", (2.5, -3.0, 4.0), 260, 3),
                                    ("PreviewFill", (-3.5, -2.0, 2.5), 90, 4),
                                    ("PreviewRim", (0.5, 3.5, 3.0), 220, 2),
                                    ("PreviewFront", (0.3, -4.0, 0.6), 110, 3)):
        lo = bpy.data.objects.get(name)
        if not lo:
            lo = bpy.data.objects.new(name, bpy.data.lights.new(name, "AREA"))
            scene.collection.objects.link(lo)
        lo.data.energy, lo.data.size = energy, size
        lo.location = loc
        _look_at(lo, (0, 0, 1.0))
    world = scene.world or bpy.data.worlds.new("World")
    scene.world = world
    world.use_nodes = True
    bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs[0].default_value = (*_srgb("#0E0E10"), 1)
    cam = bpy.data.objects.get("PreviewCam")
    if not cam:
        cam = bpy.data.objects.new("PreviewCam", bpy.data.cameras.new("PreviewCam"))
        scene.collection.objects.link(cam)
    scene.camera = cam
    scene.render.resolution_x, scene.render.resolution_y = 1280, 900
    scene.eevee.taa_render_samples = 48
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 88
    return cam


def _render(cam, loc, target, lens, path):
    cam.location = loc
    cam.data.lens = lens
    _look_at(cam, target)
    bpy.context.scene.render.filepath = path
    bpy.ops.render.render(write_still=True)


def previews(out_dir):
    """Rest side by side; squat bottom and mid-tap with a sample faulty "You" under the coach."""
    you, coach = bpy.data.objects["You"], bpy.data.objects["Coach"]
    bpy.data.objects["CoachBody"].visible_shadow = False  # a ghost casts no shadow
    cam = preview_stage()
    os.makedirs(out_dir, exist_ok=True)
    paths = []

    you.location.x, coach.location.x = -0.55, 0.55
    pose_static(you)
    pose_static(coach)
    paths.append(os.path.join(out_dir, "1-rest.jpg"))
    _render(cam, (0, -4.6, 1.15), (0, 0, 0.88), 50, paths[-1])

    you.location.x = coach.location.x = 0.0
    pose_static(you, squat_spec(1.0, fault=True))
    pose_static(coach, squat_spec(1.0))
    paths.append(os.path.join(out_dir, "2-squat-bottom-front.jpg"))
    _render(cam, (0, -3.9, 0.95), (0, 0, 0.72), 50, paths[-1])
    paths.append(os.path.join(out_dir, "3-squat-bottom-side.jpg"))
    _render(cam, (3.4, -1.9, 1.05), (0, -0.05, 0.72), 50, paths[-1])

    specs, _g = taps_specs(coach)
    touch = next(i for i, (s, u) in enumerate(taps_curve()) if s == "R" and u == 1.0)
    pose_static(coach, specs[touch])
    you_body = bpy.data.objects["YouBody"]
    you_body.hide_render = True
    paths.append(os.path.join(out_dir, "4-tap-touch.jpg"))
    _render(cam, (1.75, -2.45, 0.75), (0, -0.35, 0.38), 40, paths[-1])
    you_body.hide_render = False
    pose_static(you)
    pose_static(coach)
    return paths


if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    if "--all" in argv:
        print(json.dumps(build_all(), indent=1))
        export_all()
        write_samples()
