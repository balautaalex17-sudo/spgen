"""Detailed anatomy body for the Overview figure, built from BodyParts3D 4.0 (CC BY 4.0).

Steps (plan: spgen-archive/plan/body-hd-plan.md):
  import  read selection.json (from select.py), import each element OBJ, convert to the frame of
          public/models/anatomy-male.glb, one object per structure in collections
          skeleton / muscles / tendons. Muscles get their local Z on their long axis, so one
          shared material can draw fibres along every muscle.
  look    materials, lights, camera matching MuscleFigure (fov 30, LOOK_Y 0.785, BASE_DIST 3.71).
  render  gate stills into --out.

Run headless (factory startup, so his Blender preferences are never read or written):
  "C:/Program Files/Blender Foundation/Blender 4.2/blender.exe" --background --factory-startup \
     --python blender/body-hd/build.py -- --obj <isa_BP3D_4.0_obj_99 folder> --out <folder> [--steps import,look,render]

Frames: BodyParts3D is millimetres, Z up. The web model (glTF) is metres, Y up, x = the
person's left, z forward; in Blender that is (x, -z, y) since the glTF exporter maps Blender
Z up to glTF Y up and Blender -Y to glTF +Z. The fit below lines the femurs up with the old
model's femurs.
"""

import json
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
ARGS = {argv[i].lstrip("-"): argv[i + 1] for i in range(0, len(argv) - 1, 2)}
OBJ_DIR = ARGS.get("obj", "")
OUT = ARGS.get("out", os.path.join(HERE, "out"))
STEPS = ARGS.get("steps", "import,look,render,boxes").split(",")
BLEND = os.path.join(OUT, "body-hd.blend")

# Old anatomy-male.glb (glTF frame, metres): bounding-box centres read from its node TRS.
OLD = {
    "femur_l": (0.09190, 0.67888, -0.01989),
    "femur_r": (-0.09009, 0.67916, -0.02003),
}


def gltf_to_blender(v):
    x, y, z = v
    return Vector((x, -z, y))


def bbox_center(objs):
    pts = [o.matrix_world @ Vector(c) for o in objs for c in o.bound_box]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    return (lo + hi) / 2


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def coll(name):
    c = bpy.data.collections.get(name) or bpy.data.collections.new(name)
    if c.name not in bpy.context.scene.collection.children:
        bpy.context.scene.collection.children.link(c)
    return c


def step_import():
    clear_scene()
    sel = json.load(open(os.path.join(HERE, "selection.json"), encoding="utf-8"))
    objs = {}
    for i, e in enumerate(sel):
        path = os.path.join(OBJ_DIR, e["fj"] + ".obj")
        if not os.path.exists(path):
            print("missing", e["fj"], e["name"])
            continue
        before = set(bpy.data.objects)
        # Raw axes: no conversion, the fit below handles units and orientation.
        bpy.ops.wm.obj_import(filepath=path, forward_axis="Y", up_axis="Z")
        new = [o for o in bpy.data.objects if o not in before]
        if not new:
            continue
        o = new[0]
        if len(new) > 1:
            with bpy.context.temp_override(active_object=o, selected_editable_objects=new):
                bpy.ops.object.join()
        o.name = o.data.name = e["key"]
        o["bp3d"] = e["fj"]
        o["label"] = e["name"]
        o["layer"] = e["layer"]
        o["group"] = e["group"] or ""
        for c in list(o.users_collection):
            c.objects.unlink(o)
        coll(e["layer"]).objects.link(o)
        objs[e["key"]] = o
        if i % 50 == 0:
            print(f"import {i}/{len(sel)}")

    # Orientation: Z up already. Side: the person's left femur must land at +x (glTF) = +x (Blender).
    # Front: the sternum is in front of the thoracic spine; glTF +z forward = Blender -Y.
    fl, fr = objs["femur_l"], objs["femur_r"]
    sx = 1 if bbox_center([fl]).x > bbox_center([fr]).x else -1
    stern = [o for o in objs.values() if o["group"] == "sternum"]
    spine = [o for o in objs.values() if o["group"] == "spine_thoracic"]
    sy = 1 if bbox_center(stern).y < bbox_center(spine).y else -1  # front should be -Y in Blender
    axes = Matrix.Diagonal((sx * 0.001, sy * 0.001, 0.001, 1.0))
    raw_mid = (bbox_center([fl]) + bbox_center([fr])) / 2
    target_mid = (gltf_to_blender(OLD["femur_l"]) + gltf_to_blender(OLD["femur_r"])) / 2
    shift = target_mid - (axes @ raw_mid)
    M = Matrix.Translation(shift) @ axes
    print("fit: sx", sx, "sy", sy, "shift", tuple(round(v, 4) for v in shift))
    for o in objs.values():
        o.data.transform(M)
        if sx * sy < 0:  # a mirror flips winding
            o.data.flip_normals()
        o.data.update()
    # Report the fit against the old model.
    bpy.context.view_layer.update()
    for k in OLD:
        c = bbox_center([objs[k]])
        print("fit check", k, tuple(round(v, 4) for v in c), "old", tuple(round(v, 4) for v in gltf_to_blender(OLD[k])))

    # Side from the geometry: a few BodyParts3D files carry the other side's name (the mesh named
    # "right flexor pollicis brevis" sits in the left hand). x > 0 is the person's left.
    bpy.context.view_layer.update()
    for o in objs.values():
        g = o["group"]
        cx = bbox_center([o]).x
        if g.endswith("_l") and cx < -0.02 or g.endswith("_r") and cx > 0.02:
            o["group"] = g[:-2] + ("_l" if cx > 0 else "_r")
            print("side fixed", o.name, g, "->", o["group"])
    spread_limbs(objs, float(ARGS.get("arms", "7")), float(ARGS.get("legs", "3")))
    objs.update(add_rectus_abdominis(objs))
    objs.update(add_patellar_ligaments(objs))
    if ARGS.get("face", "none") == "procedural":
        objs.update(add_face_muscles(objs))
    else:  # skull look: no nose cartilage or ears without the face over them; the eyes stay
        # for the "statue eyes" look (step_look hides them otherwise)
        for k in [k for k, o in objs.items() if o["layer"] == "face"]:
            bpy.data.objects.remove(objs.pop(k))

    # Smooth shading, and muscles get their long axis as local Z.
    for o in objs.values():
        for p in o.data.polygons:
            p.use_smooth = True
        n = len(o.data.vertices)
        co = np.empty(n * 3, dtype=np.float64)
        o.data.vertices.foreach_get("co", co)
        co = co.reshape(-1, 3)
        c = co.mean(axis=0)
        if o["layer"] in ("muscles", "tendons") and n > 8:
            _, _, vt = np.linalg.svd(co - c, full_matrices=False)
            ax = Vector(vt[0]).normalized()
            if ax.z < 0:
                ax = -ax
            rot = ax.to_track_quat("Z", "Y").to_matrix().to_4x4()
        else:
            rot = Matrix.Identity(4)
        local = Matrix.Translation(Vector(c)) @ rot
        o.data.transform(local.inverted())
        o.matrix_world = local
        o.data.update()
    add_white_lines(objs)
    os.makedirs(OUT, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=BLEND)
    tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in objs.values())
    print("imported", len(objs), "objects,", tris, "triangles ->", BLEND)


def world_verts(o):
    co = np.empty(len(o.data.vertices) * 3)
    o.data.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)
    M = np.array(o.matrix_world)
    return co @ M[:3, :3].T + M[:3, 3]


def add_rectus_abdominis(objs):
    """BodyParts3D 4.0 has no rectus abdominis (nor internal oblique / transversus). Model one
    per side from landmarks that are in the data: it hangs beside the linea alba (its front
    depth per height comes from the linea alba mesh), from the pubic crest up to the 5th-7th
    costal cartilages, in four bellies split by three tendinous intersections (ivory strips).
    Marked added=True on every object it makes; ATTRIBUTION must say it was modelled here."""
    import bmesh

    la = world_verts(objs["linea_alba"])
    z0, z1 = la[:, 2].min() + 0.004, la[:, 2].max()
    zs = np.linspace(z0, z1, 24)
    front = np.array([la[np.abs(la[:, 2] - z) < 0.012][:, 1].min() for z in zs])

    def depth(z):
        return float(np.interp(z, zs, front))

    def width(z):  # a narrow tendon at the pubis, widest above the navel
        t = (z - z0) / (z1 - z0)
        return 0.028 + 0.050 * min(1.0, t / 0.45) ** 0.7

    def top(x):  # top edge climbs onto the costal cartilages
        return z1 + 0.35 * x

    inter = [0.0, 0.42, 0.62, 0.81, 1.0]  # bellies between these fractions of the height
    gap = 0.006
    made = {}
    for s, sx in (("l", 1), ("r", -1)):
        for i in range(4):
            for part in ("belly", "intersection"):
                if part == "intersection" and i == 3:
                    continue
                if part == "belly":
                    va, vb = inter[i] + (gap if i else 0), inter[i + 1] - (gap if i < 3 else 0)
                else:
                    va, vb = inter[i + 1] - gap, inter[i + 1] + gap
                bm = bmesh.new()
                nu, nv = 14, 18 if part == "belly" else 3
                grid = []
                for j in range(nv + 1):
                    v = va + (vb - va) * j / nv
                    row = []
                    for k in range(nu + 1):
                        u = k / nu
                        zb = z0 + (z1 - z0) * v
                        w = width(zb)
                        x = 0.0085 + u * w
                        z = zb + (top(x) - z1) * v  # rises toward the ribs near the top
                        y = depth(z) + 0.25 * (x - 0.0085) ** 2 / max(w, 1e-3)
                        if part == "belly":
                            jj = (j / nv)
                            y -= 0.006 * math.sin(math.pi * jj) ** 0.8 * math.sin(math.pi * u) ** 0.6
                        else:
                            y -= 0.001
                        row.append(bm.verts.new((sx * x, y - 0.002, z)))
                    grid.append(row)
                for j in range(nv):
                    for k in range(nu):
                        q = [grid[j][k], grid[j][k + 1], grid[j + 1][k + 1], grid[j + 1][k]]
                        bm.faces.new(q if sx > 0 else q[::-1])
                me = bpy.data.meshes.new("tmp")
                bm.to_mesh(me)
                bm.free()
                key = f"rectus_abdominis_{'belly_' + str(i + 1) if part == 'belly' else 'intersection_' + str(i + 1)}_{s}"
                o = bpy.data.objects.new(key, me)
                me.name = key
                mod = o.modifiers.new("solid", "SOLIDIFY")
                mod.thickness = 0.010 if part == "belly" else 0.004
                mod.offset = 1.0
                layer = "muscles" if part == "belly" else "tendons"
                coll(layer).objects.link(o)
                with bpy.context.temp_override(object=o, active_object=o):
                    bpy.ops.object.modifier_apply(modifier=mod.name)
                o["bp3d"] = ""
                o["label"] = ("left " if s == "l" else "right ") + ("rectus abdominis" if part == "belly" else "tendinous intersection of rectus abdominis")
                o["layer"] = layer
                o["group"] = "abdominal_muscles"
                o["added"] = True
                made[key] = o
    print("added rectus abdominis:", len(made), "objects")
    return made


def add_patellar_ligaments(objs):
    """Also missing from BodyParts3D: the patellar ligament. A tapered strap from the patella's
    lower pole to the tibial tuberosity (the front-most tibia point 4.5-7.5 cm lower)."""
    import bmesh

    made = {}
    for s in ("l", "r"):
        pv = world_verts(objs[f"patella_{s}"])
        tv = world_verts(objs[f"tibia_{s}"])
        low = pv[pv[:, 2] < pv[:, 2].min() + 0.012]
        top = np.array([low[:, 0].mean(), pv[:, 1].min() + 0.006, low[:, 2].mean()])
        band = tv[(tv[:, 2] < top[2] - 0.045) & (tv[:, 2] > top[2] - 0.075)]
        f = band[band[:, 1] < band[:, 1].min() + 0.004]
        bot = np.array([f[:, 0].mean(), f[:, 1].min() - 0.002, f[:, 2].mean()])
        # Start a little up the patella's front so the strap overlaps it.
        start = top + np.array([0, -0.004, 0.012])
        bm = bmesh.new()
        rings = []
        n_r, n_a = 14, 20
        axis = Vector(bot - start)
        side = Vector((1, 0, 0))
        fwd = axis.cross(side).normalized()
        for i in range(n_r + 1):
            t = i / n_r
            c = Vector(start + (bot - start) * t)
            w = (0.026 * (1 - t) + 0.017 * t) / 2
            d = 0.0055 - 0.001 * t
            ring = []
            for k in range(n_a):
                a = 2 * math.pi * k / n_a
                p = c + side * (math.cos(a) * w) + fwd * (math.sin(a) * d)
                ring.append(bm.verts.new(p))
            rings.append(ring)
        for i in range(n_r):
            for k in range(n_a):
                k2 = (k + 1) % n_a
                bm.faces.new([rings[i][k], rings[i][k2], rings[i + 1][k2], rings[i + 1][k]])
        bm.faces.new(rings[0][::-1])
        bm.faces.new(rings[-1])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        key = f"patellar_ligament_{s}"
        me = bpy.data.meshes.new(key)
        bm.to_mesh(me)
        bm.free()
        o = bpy.data.objects.new(key, me)
        coll("tendons").objects.link(o)
        o["bp3d"] = ""
        o["label"] = ("left " if s == "l" else "right ") + "patellar ligament"
        o["layer"] = "tendons"
        o["group"] = f"quadriceps_{s}"
        o["added"] = True
        made[key] = o
    print("added patellar ligaments:", len(made))
    return made


def add_face_muscles(objs):
    """BodyParts3D has no muscles of the face or scalp. Model the ones an atlas figure shows, as
    patches draped on the skull: each patch is laid out in a plane (front: x, z; side: y, z;
    top: x, y), every grid point is ray-cast onto the head bones, and the surface sits a
    thickness profile above the hit (thin at the patch edge, full in the middle). Landmarks
    (eyes, mouth, chin, cheekbones) come from the imported meshes, so the face follows the
    skull. All objects are added=True."""
    import bmesh
    from mathutils.bvhtree import BVHTree

    head_keys = [k for k, o in objs.items() if o["group"] in ("skull", "mandible", "teeth") or o["layer"] in ("eyes",) or "nasal" in k or "alar" in k]
    trees = []
    see_through = set()  # eyes and nose cartilage stay visible through the fascia layer
    for k in head_keys:
        if objs[k]["layer"] == "eyes" or "nasal_cartilage" in k or "alar" in k:
            see_through.add(len(trees))
        o = objs[k]
        bm = bmesh.new()
        bm.from_mesh(o.data)
        bm.transform(o.matrix_world)
        trees.append(BVHTree.FromBMesh(bm))
        bm.free()

    def cast(origin, direction, skip_see_through=False):
        best = None
        for i, t in enumerate(trees):
            loc, nrm, _, dist = t.ray_cast(Vector(origin), Vector(direction), 1.0)
            if loc is not None and (best is None or dist < best[1]):
                best = (loc, dist, i)
        if best is None or (skip_see_through and best[2] in see_through):
            return None
        return best[0]

    def centre(v):
        return (v.min(axis=0) + v.max(axis=0)) / 2

    eye = centre(world_verts(objs["iris_l"]))  # left eye, x > 0
    teeth = np.concatenate([world_verts(o) for o in objs.values() if o["group"] == "teeth"])
    mouth_z = float((teeth[:, 2].min() + teeth[:, 2].max()) / 2)
    mand = world_verts(objs["mandible"])
    chin_z = float(mand[:, 2].min())
    zyg = centre(world_verts(objs["zygomatic_bone_l"]))
    top_z = float(world_verts(objs["frontal_bone"])[:, 2].max())
    ex, ez = float(eye[0]), float(eye[2])
    eye_front = float(world_verts(objs["iris_l"])[:, 1].min())

    # Planes: name -> (ray direction, function (a, b) -> ray origin)
    FRONT = ((0, 1, 0), lambda a, b: (a, -0.5, b))
    SIDE = ((-1, 0, 0), lambda a, b: (0.5, a, b))
    TOP = ((0, 0, -1), lambda a, b: (a, b, 2.5))
    BACK = ((0, -1, 0), lambda a, b: (a, 0.5, b))

    def quad(p00, p10, p01, p11):
        p00, p10, p01, p11 = map(np.array, (p00, p10, p01, p11))
        return lambda u, v: (1 - v) * ((1 - u) * p00 + u * p10) + v * ((1 - u) * p01 + u * p11)

    def ring(c, rin, rout, a0=0.0, a1=2 * math.pi):
        c, rin, rout = map(np.array, (c, rin, rout))
        def f(u, v):
            a = a0 + (a1 - a0) * u
            r = rin + (rout - rin) * v
            return c + r * np.array((math.cos(a), math.sin(a)))
        return f

    def strip(p0, p1, w0, w1):
        p0, p1 = np.array(p0), np.array(p1)
        d = (p1 - p0) / np.linalg.norm(p1 - p0)
        nrm = np.array((-d[1], d[0]))
        return lambda u, v: p0 + (p1 - p0) * v + nrm * (u - 0.5) * (w0 * (1 - v) + w1 * v)

    # name, plane, shape, thickness (m), layer, wraps in u, grid
    L = []
    # A thin fascia under everything, so no bare skull shows between the muscles (front and sides).
    L.append(("facial_fascia", FRONT, quad((0.0, chin_z + 0.001), (0.066, chin_z + 0.018), (0.0, top_z - 0.010), (0.062, top_z - 0.030)), 0.0007, "muscles", False))
    L.append(("temporal_fascia", SIDE, quad((-0.060, chin_z + 0.020), (0.030, chin_z + 0.020), (-0.060, top_z - 0.020), (0.040, top_z - 0.035)), 0.0007, "muscles", False))
    L.append(("frontalis", FRONT, quad((0.004, ez + 0.020), (0.062, ez + 0.016), (0.004, top_z - 0.016), (0.052, top_z - 0.028)), 0.0028, "muscles", False))
    L.append(("galea_aponeurotica", TOP, quad((-0.002, -0.045), (0.055, -0.040), (-0.002, 0.100), (0.050, 0.095)), 0.0012, "tendons", False))
    L.append(("occipitalis", BACK, quad((0.004, ez - 0.012), (0.058, ez - 0.016), (0.004, ez + 0.030), (0.052, ez + 0.026)), 0.0026, "muscles", False))
    L.append(("galea_back", BACK, quad((-0.002, ez + 0.022), (0.064, ez + 0.016), (-0.002, top_z - 0.004), (0.050, top_z - 0.020)), 0.0012, "tendons", False))
    L.append(("temporalis", SIDE, quad((-0.040, ez - 0.002), (0.020, ez - 0.006), (-0.035, ez + 0.062), (0.035, ez + 0.050)), 0.0035, "muscles", False))
    L.append(("orbicularis_oculi", FRONT, ring((ex, ez), (0.0125, 0.0042), (0.029, 0.023)), 0.0026, "muscles", True))
    L.append(("procerus", FRONT, quad((0.0, ez - 0.006), (0.010, ez - 0.006), (0.0, ez + 0.022), (0.008, ez + 0.022)), 0.0016, "muscles", False))
    L.append(("levator_labii_superioris", FRONT, strip((ex - 0.010, ez - 0.020), (0.012, mouth_z + 0.011), 0.014, 0.010), 0.0028, "muscles", False))
    L.append(("zygomaticus_major", FRONT, strip((float(zyg[0]) + 0.004, float(zyg[2]) - 0.006), (0.025, mouth_z + 0.002), 0.010, 0.007), 0.0038, "muscles", False))
    L.append(("orbicularis_oris", FRONT, ring((0.0, mouth_z), (0.019, 0.0012), (0.033, 0.021)), 0.0052, "muscles", True))
    L.append(("depressor_anguli_oris", FRONT, quad((0.020, chin_z + 0.004), (0.040, chin_z + 0.008), (0.024, mouth_z - 0.010), (0.034, mouth_z - 0.004)), 0.0028, "muscles", False))
    L.append(("mentalis", FRONT, quad((0.0, chin_z + 0.004), (0.020, chin_z + 0.004), (0.0, mouth_z - 0.016), (0.016, mouth_z - 0.014)), 0.0030, "muscles", False))
    L.append(("buccinator", FRONT, quad((0.032, mouth_z - 0.014), (0.050, mouth_z - 0.016), (0.032, mouth_z + 0.016), (0.050, mouth_z + 0.020)), 0.0040, "muscles", False))
    L.append(("masseter", SIDE, quad((-0.032, chin_z + 0.030), (0.004, chin_z + 0.026), (-0.030, float(zyg[2]) - 0.010), (-0.002, float(zyg[2]) - 0.012)), 0.0060, "muscles", False))

    made = {}
    for name, (dirn, origin), shape, thick, layer, wraps in L:
        for s, sx in (("l", 1), ("r", -1)):
            if name == "orbicularis_oris" and s == "r":
                continue  # one ring across the midline
            nu, nv = (40, 10) if wraps else (18, 18)
            bm = bmesh.new()
            grid = []
            for j in range(nv + 1):
                row = []
                for k in range(nu + 1 if not wraps else nu):
                    u, v = k / (nu if not wraps else nu), j / nv
                    a, b = shape(u, v)
                    if dirn in (FRONT[0], TOP[0], BACK[0]):
                        a = sx * a
                        o = origin(a, b)
                        d = dirn
                    else:  # side plane: cast from the person's own side
                        o = (sx * 0.5, a, b)
                        d = (-sx, 0, 0)
                    hit = cast(o, d, skip_see_through=name.endswith("fascia"))
                    if hit is None and not name.endswith("fascia"):
                        # A ray can slip through a gap (between the front teeth): retry beside it.
                        for nudge in (0.0015, -0.0015, 0.003, -0.003):
                            o2 = (o[0] + nudge, o[1], o[2]) if d != SIDE[0] else (o[0], o[1] + nudge, o[2])
                            hit = cast(o2, d)
                            if hit is not None:
                                hit = hit + Vector(o) - Vector(o2)
                                break
                    if hit is not None and d == FRONT[0]:
                        for ecx in (ex, -ex):
                            if ((o[0] - ecx) / 0.030) ** 2 + ((o[2] - ez) / 0.024) ** 2 < 1:
                                hit = Vector((hit.x, min(hit.y, eye_front + 0.011), hit.z))
                    if hit is None:
                        row.append(None)
                        continue
                    pu = 1.0 if wraps else math.sin(math.pi * u) ** 0.5
                    prof = pu * math.sin(math.pi * v) ** 0.5
                    if name.endswith("fascia"):
                        prof = 1.0
                    lift = 0.0005 + thick * prof
                    p = hit - Vector(d) * lift
                    row.append(bm.verts.new(p))
                grid.append(row)
            cols = nu if wraps else nu
            for j in range(nv):
                for k in range(cols):
                    k2 = (k + 1) % nu if wraps else k + 1
                    q = [grid[j][k], grid[j][k2], grid[j + 1][k2], grid[j + 1][k]]
                    if any(x is None for x in q):
                        continue
                    try:
                        bm.faces.new(q)
                    except ValueError:
                        pass
            bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
            # Face the viewer: normals point against the ray.
            if bm.faces and sum(f.normal.dot(Vector(d)) for f in bm.faces) > 0:
                bmesh.ops.reverse_faces(bm, faces=bm.faces)
            key = name if name == "orbicularis_oris" else f"{name}_{s}"
            me = bpy.data.meshes.new(key)
            bm.to_mesh(me)
            bm.free()
            if not me.polygons:
                print("face: no hits for", key)
                continue
            ob = bpy.data.objects.new(key, me)
            coll(layer).objects.link(ob)
            ob["bp3d"] = ""
            ob["label"] = ("left " if s == "l" else "right ") + name.replace("_", " ")
            ob["layer"] = layer
            ob["group"] = "face"
            ob["added"] = True
            made[key] = ob
    print("added face:", len(made), "objects")
    return made


def add_white_lines(objs):
    """The atlas look: thin ivory lines where a muscle meets a neighbour or a bone (its seams and
    attachments), plus the flat tendon sheets (aponeuroses) an atlas paints white. Written per
    vertex into the float attribute "lines" (0..1) on every muscle; the muscle shader takes the
    max of it and the tendon ends."""
    from mathutils.kdtree import KDTree

    others = [o for o in objs.values() if o["layer"] in ("muscles", "skeleton", "tendons") and not o.name.endswith("fascia_l") and not o.name.endswith("fascia_r")]
    pts, owner = [], []
    for i, o in enumerate(others):
        v = world_verts(o)
        pts.append(v)
        owner.append(np.full(len(v), i))
    allp = np.concatenate(pts)
    own = np.concatenate(owner)
    kd = KDTree(len(allp))
    for i, p in enumerate(allp):
        kd.insert(p, i)
    kd.balance()
    near, far = 0.0012, 0.0032
    for i, o in enumerate(others):
        if o["layer"] != "muscles":
            continue
        v = world_verts(o)
        if o["group"] == "face":  # draped on the skull: every point is near bone, keep only the ends
            attr = o.data.attributes.get("lines") or o.data.attributes.new("lines", "FLOAT", "POINT")
            attr.data.foreach_set("value", np.zeros(len(v), dtype=np.float32))
            continue
        val = np.zeros(len(v))
        for j, p in enumerate(v):
            best = far
            for _, idx, dist in kd.find_range(p, far):
                if own[idx] != i and dist < best:
                    best = dist
            t = min(1.0, max(0.0, (best - near) / (far - near)))
            val[j] = 1.0 - t * t * (3 - 2 * t)
        # Aponeuroses an atlas shows white (x is the person's left, y < 0 the front, z up).
        ax, ay, az = np.abs(v[:, 0]), v[:, 1], v[:, 2]
        n = o.name
        if n.startswith("external_oblique"):
            val = np.maximum(val, ((ax < 0.088) & (az < 1.16) & (ay < 0)).astype(float))  # sheet beside the rectus
            val = np.maximum(val, ((az < 0.955) & (ay < 0)).astype(float) * 0.9)  # inguinal ligament edge
        elif n.startswith("transverse_part_of_trapezius") or n.startswith("descending_part_of_trapezius"):
            val = np.maximum(val, ((ax < 0.032) & (az > 1.36) & (az < 1.50) & (ay > 0)).astype(float))
        elif n.startswith("latissimus_dorsi"):
            val = np.maximum(val, ((ax < 0.085) & (az < 1.13) & (ay > 0)).astype(float))
        attr = o.data.attributes.get("lines") or o.data.attributes.new("lines", "FLOAT", "POINT")
        attr.data.foreach_set("value", val.astype(np.float32))
    print("white lines: done for", sum(1 for o in others if o["layer"] == "muscles"), "muscles")


def spread_limbs(objs, arm_deg, leg_deg):
    """Pose like the reference figure: arms out from the body and feet apart. Each arm turns
    about its shoulder joint and each leg about its hip, in the frontal plane. A vertex's share
    of the turn ramps from 0 at the joint to 1 a few centimetres down the limb; muscles that
    cross the joint from the trunk (pectoralis major, latissimus, teres major, rotator cuff,
    glutes, adductors, iliopsoas) also fade out with distance from the limb's axis, so their
    trunk ends stay put and they stretch. Marker anchors on the limbs must get the same turn
    (see spread_point, written to pose.json)."""

    def verts(o):
        return world_verts(o)

    def set_world(o, w):
        M = np.array(o.matrix_world)
        inv = np.linalg.inv(M)
        local = w @ inv[:3, :3].T + inv[:3, 3]
        o.data.vertices.foreach_set("co", local.astype(np.float32).ravel())
        o.data.update()

    def smooth(e0, e1, x):
        t = np.clip((x - e0) / (e1 - e0), 0, 1)
        return t * t * (3 - 2 * t)

    pose = {}
    for side, sx in (("l", 1), ("r", -1)):
        for limb, deg in (("arm", arm_deg), ("leg", leg_deg)):
            if deg == 0:
                continue
            if limb == "arm":
                hb = verts(objs[f"humerus_{side}"])
                J = hb[hb[:, 2] > hb[:, 2].max() - 0.03].mean(axis=0)
                E = hb[hb[:, 2] < hb[:, 2].min() + 0.03].mean(axis=0)
                rigid_groups = {f"humerus_{side}", f"forearm_{side}", f"hand_{side}", f"upper_arm_muscles_{side}", f"forearm_muscles_{side}", f"hand_muscles_{side}", f"deltoid_{side}"}
                cross = lambda o: o["group"] == f"rotator_cuff_{side}" or any(n in o.name for n in ("pectoralis_major", "latissimus", "teres_major")) and o.name.endswith("_" + side)
                ramp = (-0.02, 0.06)
                fall = (0.04, 0.09)
            else:
                fb = verts(objs[f"femur_{side}"])
                top = fb[fb[:, 2] > fb[:, 2].max() - 0.05]
                J = top[np.abs(top[:, 0]) < np.median(np.abs(top[:, 0]))].mean(axis=0)  # femoral head (medial)
                E = fb[fb[:, 2] < fb[:, 2].min() + 0.03].mean(axis=0)
                rigid_groups = {f"femur_{side}", f"patella_{side}", f"lower_leg_{side}", f"foot_{side}", f"quadriceps_{side}", f"hamstrings_{side}", f"calf_{side}", f"shin_muscles_{side}", f"foot_muscles_{side}"}
                cross = lambda o: o["group"] in (f"adductors_{side}", f"gluteal_{side}", f"iliopsoas_{side}")
                ramp = (-0.03, 0.10)
                fall = (0.06, 0.12)
            axis = (E - J) / np.linalg.norm(E - J)
            # Abduction: turn in the x-z plane, away from the midline.
            th = math.radians(deg) * sx
            c, s_ = math.cos(th), math.sin(th)
            R = np.array([[c, 0, -s_], [0, 1, 0], [s_, 0, c]])  # +th moves a downward vector toward +x
            pose[f"{limb}_{side}"] = {"joint": J.tolist(), "axis": axis.tolist(), "deg": deg * sx, "ramp": ramp}
            for o in objs.values():
                is_rigid = o["group"] in rigid_groups
                is_cross = (not is_rigid) and cross(o)
                if not (is_rigid or is_cross):
                    continue
                v = verts(o)
                d = v - J
                along = d @ axis
                w = smooth(ramp[0], ramp[1], along)
                if is_cross:
                    perp = np.linalg.norm(d - np.outer(along, axis), axis=1)
                    w = w * (1 - smooth(fall[0], fall[1], perp))
                # Turn each vertex by its share of the angle (rotation about J).
                ang = th * w
                cs, sn = np.cos(ang), np.sin(ang)
                x, z = d[:, 0], d[:, 2]
                nv = v.copy()
                nv[:, 0] = J[0] + x * cs - z * sn
                nv[:, 2] = J[2] + x * sn + z * cs
                set_world(o, nv)
    json.dump(pose, open(os.path.join(OUT, "pose.json"), "w"), indent=1)
    print("spread limbs:", {k: round(v["deg"], 1) for k, v in pose.items()})


# --------------------------------------------------------------------------- look


def with_ao(nt, bsdf, distance=0.03):
    """Darken creases: route whatever feeds Base Color through an AO node (Cycles)."""
    src = bsdf.inputs["Base Color"]
    ao = nt.nodes.new("ShaderNodeAmbientOcclusion")
    ao.location = (bsdf.location.x - 220, bsdf.location.y + 200)
    ao.inputs["Distance"].default_value = distance
    if src.links:
        nt.links.new(src.links[0].from_socket, ao.inputs["Color"])
    else:
        ao.inputs["Color"].default_value = src.default_value
    nt.links.new(ao.outputs["Color"], src)


def node(nt, kind, loc=(0, 0), **inputs):
    n = nt.nodes.new(kind)
    n.location = loc
    for k, v in inputs.items():
        n.inputs[k].default_value = v
    return n


def hex_rgba(h):
    h = h.lstrip("#")
    srgb = [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb]
    return (*lin, 1.0)


def principled(nt):
    return next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")


def mat_muscle():
    m = bpy.data.materials.new("muscle")
    m.use_nodes = True
    nt = m.node_tree
    bsdf = principled(nt)
    L = nt.links.new
    tc = node(nt, "ShaderNodeTexCoord", (-1400, 0))
    # Fibres: noise stretched along local Z (the muscle's long axis).
    mp = node(nt, "ShaderNodeMapping", (-1200, 0))
    mp.inputs["Scale"].default_value = (90, 90, 3.5)
    L(tc.outputs["Object"], mp.inputs["Vector"])
    fib = node(nt, "ShaderNodeTexNoise", (-1000, 0), Detail=4.0, Roughness=0.55)
    fib.inputs["Scale"].default_value = 1.0
    L(mp.outputs["Vector"], fib.inputs["Vector"])
    ramp = node(nt, "ShaderNodeValToRGB", (-800, 0))
    ramp.color_ramp.elements[0].position = 0.35
    ramp.color_ramp.elements[1].position = 0.68
    L(fib.outputs["Fac"], ramp.inputs["Fac"])
    # Per-muscle shade: a few close reds so neighbours read apart.
    oi = node(nt, "ShaderNodeObjectInfo", (-1000, 300))
    shade = node(nt, "ShaderNodeValToRGB", (-800, 300))
    cr = shade.color_ramp
    cr.interpolation = "CONSTANT"
    cr.elements[0].color = hex_rgba("#9b4436")
    cr.elements[1].position = 0.5
    cr.elements[1].color = hex_rgba("#aa5042")
    e = cr.elements.new(0.25)
    e.color = hex_rgba("#a14838")
    e = cr.elements.new(0.75)
    e.color = hex_rgba("#b15848")
    L(oi.outputs["Random"], shade.inputs["Fac"])
    dark = node(nt, "ShaderNodeMix", (-550, 200))
    dark.data_type = "RGBA"
    dark.blend_type = "MULTIPLY"
    dark.inputs["Factor"].default_value = 0.7
    L(shade.outputs["Color"], dark.inputs["A"])
    L(ramp.outputs["Color"], dark.inputs["B"])
    # Tendon ends: near the two ends of the long axis the muscle turns ivory.
    gen = node(nt, "ShaderNodeSeparateXYZ", (-1200, -400))
    L(tc.outputs["Generated"], gen.inputs["Vector"])
    one_minus = node(nt, "ShaderNodeMath", (-1000, -450))
    one_minus.operation = "SUBTRACT"
    one_minus.inputs[0].default_value = 1.0
    L(gen.outputs["Z"], one_minus.inputs[1])
    end = node(nt, "ShaderNodeMath", (-850, -400))
    end.operation = "MINIMUM"
    L(gen.outputs["Z"], end.inputs[0])
    L(one_minus.outputs["Value"], end.inputs[1])
    jit = node(nt, "ShaderNodeMath", (-700, -400))
    jit.operation = "MULTIPLY_ADD"
    L(fib.outputs["Fac"], jit.inputs[0])
    jit.inputs[1].default_value = 0.05
    L(end.outputs["Value"], jit.inputs[2])
    tmask = node(nt, "ShaderNodeMapRange", (-550, -400))
    tmask.inputs["From Min"].default_value = 0.09
    tmask.inputs["From Max"].default_value = 0.14
    tmask.inputs["To Min"].default_value = 1.0
    tmask.inputs["To Max"].default_value = 0.0
    L(jit.outputs["Value"], tmask.inputs["Value"])
    tendon = node(nt, "ShaderNodeMix", (-150, 100))
    tendon.data_type = "RGBA"
    lines = node(nt, "ShaderNodeAttribute", (-550, -650))
    lines.attribute_name = "lines"
    lines.attribute_type = "GEOMETRY"
    allw = node(nt, "ShaderNodeMath", (-350, -500))
    allw.operation = "MAXIMUM"
    L(tmask.outputs["Result"], allw.inputs[0])
    L(lines.outputs["Fac"], allw.inputs[1])
    tmask = allw
    L(tmask.outputs["Value"], tendon.inputs["Factor"])
    L(dark.outputs["Result"], tendon.inputs["A"])
    tendon.inputs["B"].default_value = hex_rgba("#cdbb98")
    L(tendon.outputs["Result"], bsdf.inputs["Base Color"])
    rough = node(nt, "ShaderNodeMapRange", (-150, -200))
    rough.inputs["To Min"].default_value = 0.42
    rough.inputs["To Max"].default_value = 0.32
    L(tmask.outputs["Value"], rough.inputs["Value"])
    L(rough.outputs["Result"], bsdf.inputs["Roughness"])
    bump = node(nt, "ShaderNodeBump", (-150, -450), Strength=0.6, Distance=0.0015)
    L(fib.outputs["Fac"], bump.inputs["Height"])
    L(bump.outputs["Normal"], bsdf.inputs["Normal"])
    bsdf.inputs["Subsurface Weight"].default_value = 0.12
    bsdf.inputs["Subsurface Radius"].default_value = (0.9, 0.25, 0.15)
    bsdf.inputs["Subsurface Scale"].default_value = 0.004
    bsdf.inputs["Specular IOR Level"].default_value = 0.6
    with_ao(nt, bsdf, 0.05)
    return m


def mat_plain(name, color, rough, bump_scale=0.0, fibre=False, sss=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = principled(nt)
    bsdf.inputs["Base Color"].default_value = hex_rgba(color)
    bsdf.inputs["Roughness"].default_value = rough
    if sss:  # soft, slightly translucent bone (the "friendly" look)
        bsdf.inputs["Subsurface Weight"].default_value = sss
        bsdf.inputs["Subsurface Radius"].default_value = (1.0, 0.6, 0.35)
        bsdf.inputs["Subsurface Scale"].default_value = 0.003
        bsdf.inputs["Specular IOR Level"].default_value = 0.3
    if bump_scale:
        tc = node(nt, "ShaderNodeTexCoord", (-900, -300))
        mp = node(nt, "ShaderNodeMapping", (-700, -300))
        mp.inputs["Scale"].default_value = (bump_scale, bump_scale, bump_scale / 25 if fibre else bump_scale)
        nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
        nz = node(nt, "ShaderNodeTexNoise", (-500, -300), Detail=3.0)
        nt.links.new(mp.outputs["Vector"], nz.inputs["Vector"])
        b = node(nt, "ShaderNodeBump", (-250, -300), Strength=0.15, Distance=0.001)
        nt.links.new(nz.outputs["Fac"], b.inputs["Height"])
        nt.links.new(b.outputs["Normal"], bsdf.inputs["Normal"])
    with_ao(nt, bsdf)
    return m


def ensure_loaded():
    # A run that starts at "look" or "render" begins in Blender's default scene (cube, camera,
    # light): open the saved body instead.
    if os.path.normcase(os.path.abspath(bpy.data.filepath or "-")) != os.path.normcase(os.path.abspath(BLEND)):
        bpy.ops.wm.open_mainfile(filepath=BLEND)


def step_look():
    ensure_loaded()
    sc = bpy.context.scene
    for o in [o for o in bpy.data.objects if o.type in ("CAMERA", "LIGHT")]:
        bpy.data.objects.remove(o)
    for m in list(bpy.data.materials):
        bpy.data.materials.remove(m)
    muscle = mat_muscle()
    bone = mat_plain("bone", "#c2b597", 0.55, bump_scale=400)
    cart = mat_plain("cartilage", "#c6b89c", 0.45, bump_scale=300)
    sclera = mat_plain("sclera", "#d9d2cc", 0.25)
    iris = mat_plain("iris", "#4a3a33", 0.2)
    pupil = mat_plain("pupil", "#0d0b0a", 0.15)
    tend = mat_plain("tendon", "#c9b48f", 0.4, bump_scale=160, fibre=True)
    # The skull faces the key light head-on and rendered near white (median 252,233,197):
    # a darker, warmer, matte bone so the head reads at the body's bone tone (Alex: "less white").
    # --bones plain | soft | soft-eyes. "soft" (Alex: "less raw and more friendly"): no grain on
    # the bone, matte with a little subsurface, and the skull, jaw and teeth fused into one smooth
    # render-only shell (voxel remesh closes the sutures and the gaps between the teeth).
    # "soft-eyes" also keeps the eyeballs in bone colour, like a statue, so the sockets aren't holes.
    style = ARGS.get("bones", "plain")
    soft = style.startswith("soft")
    skull_hex = ARGS.get("skull", "#9a8466")
    if soft:
        bone = mat_plain("bone", ARGS.get("bone", "#c2b597"), 0.62, sss=0.25)
        skull = mat_plain("skull", skull_hex, 0.68, sss=0.25)
    else:
        skull = mat_plain("skull", skull_hex, 0.7, bump_scale=400)
    for o in [o for o in bpy.data.objects if o.get("layer") == "render_only"]:
        bpy.data.objects.remove(o)
    procedural_face = any(o.get("group") == "face" for o in bpy.data.objects)
    for o in bpy.data.objects:
        if o.type != "MESH":
            continue
        o.hide_render = False
        lay = o.get("layer")
        if lay == "eyes" and not procedural_face:
            m = skull
            o.hide_render = style != "soft-eyes" or "sclera" not in o.name
        elif lay == "eyes":
            m = iris if "iris" in o.name else pupil if "lens" in o.name else sclera
        elif lay == "face":
            m = muscle if o.name == "external_ear" else tend
        else:
            m = muscle if lay == "muscles" else tend if lay == "tendons" else cart if ("cartilage" in o.name or o.name == "trachea") else bone
            if m is bone and o.get("group") in ("skull", "mandible", "teeth"):
                m = skull
        o.data.materials.clear()
        o.data.materials.append(m)
    if soft:
        parts = [o for o in bpy.data.objects if o.type == "MESH" and o.get("group") in ("skull", "mandible", "teeth")]
        copies = []
        for o in parts:
            c = o.copy()
            c.data = o.data.copy()
            sc.collection.objects.link(c)
            copies.append(c)
            o.hide_render = True
        with bpy.context.temp_override(active_object=copies[0], selected_editable_objects=copies, selected_objects=copies):
            bpy.ops.object.join()
        h = copies[0]
        h.name = "skull_soft"
        h["layer"], h["group"] = "render_only", "skull_soft"
        rm = h.modifiers.new("remesh", "REMESH")
        rm.mode = "VOXEL"
        rm.voxel_size = float(ARGS.get("voxel", "0.0022"))
        rm.use_smooth_shade = True
        sm = h.modifiers.new("smooth", "SMOOTH")
        sm.factor, sm.iterations = 0.7, 8
        h.data.materials.clear()
        h.data.materials.append(skull)
        print("soft skull from", len(parts), "parts")

    # Camera = MuscleFigure at zoom 0: three (0, 0.785, 3.71) looking -z, vertical fov 30.
    cam_data = bpy.data.cameras.new("cam")
    cam_data.sensor_fit = "VERTICAL"
    cam_data.angle_y = math.radians(30)
    cam_data.clip_start, cam_data.clip_end = 0.01, 20
    cam = bpy.data.objects.new("cam", cam_data)
    sc.collection.objects.link(cam)
    cam.location = gltf_to_blender((0, 0.785, 3.71))
    cam.rotation_euler = (math.radians(90), 0, 0)
    sc.camera = cam

    # Soft studio light like the reference: big key from the upper left front, fill, faint rim.
    def area(name, loc, energy, size, color=(1, 1, 1)):
        d = bpy.data.lights.new(name, "AREA")
        d.energy, d.size, d.color = energy, size, color
        o = bpy.data.objects.new(name, d)
        sc.collection.objects.link(o)
        o.location = loc
        direction = Vector((0, 0, 1.0)) - Vector(loc)
        o.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

    area("key", (-1.6, -3.2, 2.6), 420, 2.5)
    area("fill", (2.2, -2.6, 1.0), 90, 3.0, (1.0, 0.96, 0.93))
    area("rim", (0.6, 2.5, 2.2), 180, 1.5)
    world = bpy.data.worlds.new("world")
    sc.world = world
    world.use_nodes = True
    bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs["Color"].default_value = hex_rgba("#e9e9e5")
    bg.inputs["Strength"].default_value = 0.35

    try:
        sc.render.engine = "CYCLES"
    except TypeError as e:
        print("engine", e)
    sc.cycles.samples = int(ARGS.get("samples", "96"))
    sc.cycles.use_denoising = True
    sc.render.film_transparent = True
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    bpy.ops.wm.save_as_mainfile(filepath=BLEND)
    print("look saved", BLEND)


def use_gpu():
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for kind in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = kind
            prefs.get_devices()
            devs = [d for d in prefs.devices if d.type == kind]
            if devs:
                for d in prefs.devices:
                    d.use = d.type == kind
                bpy.context.scene.cycles.device = "GPU"
                print("gpu", kind, [d.name for d in devs])
                return
        except TypeError:
            continue
    print("gpu: none, CPU render")


def render(name, w, h, cam_y, dist, turn=0.0):
    """turn: degrees the camera orbits around the body (0 front, 90 the person's right side, 180 back)."""
    sc = bpy.context.scene
    cam = sc.camera
    a = math.radians(turn)
    # glTF frame: front camera at +z; orbit toward the person's right (-x).
    cam.location = gltf_to_blender((-dist * math.sin(a), cam_y, dist * math.cos(a)))
    cam.rotation_euler = (math.radians(90), 0, -a)
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    sc.render.filepath = os.path.join(OUT, name + ARGS.get("tag", "") + ".png")
    bpy.ops.render.render(write_still=True)
    print("rendered", sc.render.filepath)


def step_render():
    ensure_loaded()
    use_gpu()
    # Whole figure, MuscleFigure box at 2x (box 358 x 846 stage px; the patient app shows it
    # about 356 x 821 device px on Alex's screen).
    shots = [
        ("figure-2x", 716, 1692, 0.785, 3.71, 0),
        # The app turns the figure: check the side and the back too.
        ("figure-side-2x", 716, 1692, 0.785, 3.71, 90),
        ("figure-back-2x", 716, 1692, 0.785, 3.71, 180),
        # Thighs and knees close up, and the head and neck.
        ("knee-thigh", 900, 1100, 0.55, 1.05, 0),
        ("head", 760, 860, 1.53, 0.72, 0),
    ]
    only = ARGS.get("only")
    for name, w, h, y, d, t in shots:
        if not only or name in only.split(","):
            render(name, w, h, y, d, turn=t)


def step_boxes():
    """World bounding box per old group, in the glTF frame, for the fit check against anatomy-male.glb."""
    ensure_loaded()
    boxes = {}
    low = []
    for o in bpy.data.objects:
        if o.type != "MESH":
            continue
        v = world_verts(o)
        g = np.stack([v[:, 0], v[:, 2], -v[:, 1]], axis=1)  # Blender -> glTF
        low.append((float(g[:, 1].min()), o.name))
        k = o.get("group") or o.name
        lo, hi = g.min(axis=0), g.max(axis=0)
        if k in boxes:
            lo = np.minimum(lo, boxes[k][0])
            hi = np.maximum(hi, boxes[k][1])
        boxes[k] = (lo, hi)
    out = {k: [list(map(float, a)), list(map(float, b))] for k, (a, b) in boxes.items()}
    json.dump({"boxes": out, "lowest": sorted(low)[:5]}, open(os.path.join(OUT, "boxes.json"), "w"), indent=1)
    print("boxes ->", os.path.join(OUT, "boxes.json"))


if "import" in STEPS:
    step_import()
if "look" in STEPS:
    step_look()
if "render" in STEPS:
    step_render()
if "boxes" in STEPS:
    step_boxes()
