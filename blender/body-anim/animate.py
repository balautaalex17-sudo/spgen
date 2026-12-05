"""Animate the Overview's anatomy body (blender/body-hd) through the app's exercise motions.

Rig: about 20 bones at joints measured from its own bones (femoral heads, condyles, ...). Every
object gets weights from its group: bones follow one bone; muscles blend across the joints they
cross (smooth ramps along the limb, like build.py's spread_limbs); everything on the trunk blends
by height between pelvis, spine, chest, neck and head. Armature modifier with Preserve Volume.

Motion: work/body-anim/motions/<motion>.json (export-motions.ts: the 13 synth joints per frame,
synth frame: x = person's left, y up, z forward). Bones are aimed along the synth directions and keep
the body's own lengths; planted ankles are put back on the floor.

Opens the .blend read-only (never saves over it). Frames that already exist are skipped.

  blender --background --factory-startup --python blender/body-anim/animate.py -- \
     --blend <body-hd.blend> --motion work/body-anim/motions/tke.json --out <dir> \
     [--frames 0,18,36] [--size 720x900] [--samples 48] [--turn 60] [--save-rig <rigged.blend>]
"""

import argparse
import json
import math
import os
import sys
import time

import bpy
import numpy as np
from mathutils import Matrix, Quaternion, Vector

p = argparse.ArgumentParser()
p.add_argument("--blend", required=True)
p.add_argument("--motion", required=True)
p.add_argument("--out", required=True)
p.add_argument("--frames", default="")
p.add_argument("--size", default="720x900")
p.add_argument("--samples", type=int, default=48)
p.add_argument("--turn", type=float, default=None, help="camera orbit, degrees toward the person's right (0 front)")
p.add_argument("--save-rig", default="")
a = p.parse_args(sys.argv[sys.argv.index("--") + 1 :])
os.makedirs(a.out, exist_ok=True)
W, H = (int(v) for v in a.size.split("x"))

bpy.ops.wm.open_mainfile(filepath=a.blend)
sc = bpy.context.scene
T0 = time.time()

# ----------------------------------------------------------------------------- measure joints

objs = [o for o in bpy.data.objects if o.type == "MESH"]
by_group = {}
for o in objs:
    by_group.setdefault(o.get("group", ""), []).append(o)


def wverts(o):
    n = len(o.data.vertices)
    co = np.empty(n * 3, np.float32)
    o.data.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3).astype(np.float64)
    M = np.array(o.matrix_world)
    return co @ M[:3, :3].T + M[:3, 3]


def gverts(g):
    return np.concatenate([wverts(o) for o in by_group[g]])


def unit(v):
    return v / (np.linalg.norm(v) or 1)


J = {}
for s in ("l", "r"):
    fb = gverts(f"femur_{s}")
    top = fb[fb[:, 2] > fb[:, 2].max() - 0.05]
    J[f"hip_{s}"] = top[np.abs(top[:, 0]) < np.median(np.abs(top[:, 0]))].mean(0)  # femoral head (medial)
    J[f"knee_{s}"] = fb[fb[:, 2] < fb[:, 2].min() + 0.03].mean(0) + np.array([0, 0, 0.012])
    lb = gverts(f"lower_leg_{s}")
    J[f"ankle_{s}"] = lb[lb[:, 2] < lb[:, 2].min() + 0.035].mean(0) + np.array([0, 0, 0.01])
    ft = gverts(f"foot_{s}")
    J[f"toe_{s}"] = ft[ft[:, 1] < ft[:, 1].min() + 0.03].mean(0)
    hb = gverts(f"humerus_{s}")
    ax = unit(hb[hb[:, 2] < hb[:, 2].min() + 0.03].mean(0) - hb[hb[:, 2] > hb[:, 2].max() - 0.03].mean(0))
    t = hb @ ax
    J[f"shoulder_{s}"] = hb[t < t.min() + 0.035].mean(0)
    J[f"elbow_{s}"] = hb[t > t.max() - 0.025].mean(0)
    fa = gverts(f"forearm_{s}")
    ax2 = unit(fa.mean(0) - J[f"elbow_{s}"])
    t2 = fa @ ax2
    J[f"wrist_{s}"] = fa[t2 > t2.max() - 0.02].mean(0)
    hd = gverts(f"hand_{s}")
    t3 = hd @ unit(J[f"wrist_{s}"] - J[f"elbow_{s}"])
    J[f"handtip_{s}"] = hd[t3 > t3.max() - 0.03].mean(0)
hipmid = (J["hip_l"] + J["hip_r"]) / 2
lum = gverts("spine_lumbar")
th = gverts("spine_thoracic")
cv = gverts("spine_cervical")
SPINE_Y = float(lum[:, 1].mean())
Z_SPINE, Z_CHEST, Z_NECK, Z_HEAD = 1.05, 1.22, 1.44, 1.555
J["spine0"] = np.array([0, SPINE_Y, Z_SPINE])
J["chest0"] = np.array([0, float(th[:, 1].mean()), Z_CHEST])
J["neck0"] = np.array([0, float(cv[:, 1].mean()), Z_NECK])
J["head0"] = np.array([0, float(cv[:, 1].mean()), Z_HEAD])
J["headtop"] = np.array([0, 0.0, 1.71])
print("joints", {k: np.round(v, 3).tolist() for k, v in J.items()})

# ----------------------------------------------------------------------------- armature

BONES = [  # name, head, tail, parent
    ("pelvis", hipmid, J["spine0"], None),
    ("spine", J["spine0"], J["chest0"], "pelvis"),
    ("chest", J["chest0"], J["neck0"], "spine"),
    ("neck", J["neck0"], J["head0"], "chest"),
    ("head", J["head0"], J["headtop"], "neck"),
]
for s in ("l", "r"):
    BONES += [
        (f"thigh_{s}", J[f"hip_{s}"], J[f"knee_{s}"], "pelvis"),
        (f"shin_{s}", J[f"knee_{s}"], J[f"ankle_{s}"], f"thigh_{s}"),
        (f"foot_{s}", J[f"ankle_{s}"], J[f"toe_{s}"], f"shin_{s}"),
        (f"upperarm_{s}", J[f"shoulder_{s}"], J[f"elbow_{s}"], "chest"),
        (f"forearm_{s}", J[f"elbow_{s}"], J[f"wrist_{s}"], f"upperarm_{s}"),
        (f"hand_{s}", J[f"wrist_{s}"], J[f"handtip_{s}"], f"forearm_{s}"),
    ]
PARENT = {b[0]: b[3] for b in BONES}

arm_data = bpy.data.armatures.new("rig")
rig = bpy.data.objects.new("rig", arm_data)
sc.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode="EDIT")
for name, h, t, par in BONES:
    eb = arm_data.edit_bones.new(name)
    eb.head, eb.tail = Vector(h), Vector(t)
    eb.roll = 0
    if par:
        eb.parent = arm_data.edit_bones[par]
bpy.ops.object.mode_set(mode="OBJECT")

# ----------------------------------------------------------------------------- weights


def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def trunk_weights(v):
    z = v[:, 2]
    b1 = smooth(Z_SPINE - 0.04, Z_SPINE + 0.04, z)
    b2 = smooth(Z_CHEST - 0.05, Z_CHEST + 0.05, z)
    b3 = smooth(Z_NECK - 0.03, Z_NECK + 0.04, z)
    b4 = smooth(Z_HEAD - 0.03, Z_HEAD + 0.03, z)
    return {"pelvis": 1 - b1, "spine": b1 * (1 - b2), "chest": b1 * b2 * (1 - b3), "neck": b1 * b2 * b3 * (1 - b4), "head": b1 * b2 * b3 * b4}


def chain(v, joints, bones, ramps, rigid=None, cross_fall=None):
    """Weights along root -> bones[0] -> bones[1] -> bones[2]. joints[i] starts bones[i].
    rigid = index of the bone the whole object follows. cross_fall: perpendicular fade at the first joint."""
    n = len(v)
    s = []
    for i in range(3):
        j0 = joints[i]
        j1 = joints[i + 1]
        ax = unit(j1 - j0)
        al = (v - j0) @ ax
        si = smooth(ramps[i][0], ramps[i][1], al)
        if i == 0 and cross_fall is not None:
            perp = np.linalg.norm((v - j0) - np.outer(al, ax), axis=1)
            si = si * (1 - smooth(cross_fall[0], cross_fall[1], perp))
        s.append(si)
    if rigid is not None:
        s = [np.full(n, 1.0 if k <= rigid else 0.0) for k in range(3)]
    root = 1 - s[0]
    w = {bones[0]: s[0] * (1 - s[1]), bones[1]: s[0] * s[1] * (1 - s[2]), bones[2]: s[0] * s[1] * s[2]}
    tw = trunk_weights(v)
    for k, val in tw.items():
        w[k] = w.get(k, 0) + root * val
    return w


HEAD_GROUPS = {"skull", "skull_soft", "mandible", "teeth", "head"}
CHEST_GROUPS = {"scapula_l", "scapula_r", "clavicle_l", "clavicle_r"}


def weights_for(o, v):
    g = o.get("group", "")
    name = o.name.lower()
    side = g[-1] if g[-2:] in ("_l", "_r") else (name[-1] if name[-2:] in ("_l", "_r") else "")
    if g in HEAD_GROUPS or o.users_collection[0].name == "eyes":
        return {"head": np.ones(len(v))}
    if g in CHEST_GROUPS:
        return {"chest": np.ones(len(v))}
    if g == "pelvis":
        return {"pelvis": np.ones(len(v))}
    leg = {"femur": 0, "lower_leg": 1, "foot": 2, "foot_muscles": 2, "patella": 1}
    leg_soft = {"quadriceps", "hamstrings", "calf", "shin_muscles", "adductors", "gluteal", "iliopsoas"}
    base = g[:-2] if side else g
    if base == "gluteal" and any(k in name for k in ("iliotibial", "tensor")):
        base = "quadriceps"  # the IT band and TFL sit in the glute group but run down the thigh to the knee
    if side and (base in leg or base in leg_soft):
        js = [J[f"hip_{side}"], J[f"knee_{side}"], J[f"ankle_{side}"], J[f"toe_{side}"]]
        # Muscles behind and beside the hip (glutes, hamstring origins) stay mostly with the pelvis and
        # stretch over a long ramp, or deep hip bends drag them off the pelvis bone.
        hip_ramp, fall = {
            "gluteal": ((0.0, 0.2), (0.04, 0.1)),
            "hamstrings": ((0.0, 0.16), (0.05, 0.11)),
            "adductors": ((-0.02, 0.14), (0.06, 0.12)),
            "iliopsoas": ((-0.03, 0.1), (0.06, 0.12)),
        }.get(base, ((-0.03, 0.08), None))
        return chain(
            v, js, [f"thigh_{side}", f"shin_{side}", f"foot_{side}"],
            ramps=[hip_ramp, (-0.035, 0.035), (-0.005, 0.03)],
            rigid=leg.get(base),
            cross_fall=fall,
        )
    arm = {"humerus": 0, "forearm": 1, "hand": 2}
    arm_soft = {"upper_arm_muscles", "forearm_muscles", "hand_muscles", "deltoid", "rotator_cuff"}
    is_cross = any(k in name for k in ("pectoralis_major", "latissimus", "teres_major"))
    if side and (base in arm or base in arm_soft or is_cross):
        js = [J[f"shoulder_{side}"], J[f"elbow_{side}"], J[f"wrist_{side}"], J[f"handtip_{side}"]]
        return chain(
            v, js, [f"upperarm_{side}", f"forearm_{side}", f"hand_{side}"],
            ramps=[(-0.02, 0.06), (-0.03, 0.03), (-0.01, 0.02)],
            rigid=arm.get(base),
            cross_fall=(0.04, 0.09) if (base == "rotator_cuff" or is_cross) else None,
        )
    return trunk_weights(v)


LEVELS = 40
for o in objs:
    v = wverts(o)
    w = weights_for(o, v)
    tot = sum(w.values())
    for bone, val in w.items():
        q = np.round(val / np.maximum(tot, 1e-9) * LEVELS).astype(int)
        if not q.any():
            continue
        vg = o.vertex_groups.new(name=bone)
        for lv in np.unique(q[q > 0]):
            vg.add(np.nonzero(q == lv)[0].tolist(), float(lv) / LEVELS, "REPLACE")
    m = o.modifiers.new("rig", "ARMATURE")
    m.object = rig
    m.use_deform_preserve_volume = True
    if len(o.modifiers) > 1:
        try:
            o.modifiers.move(len(o.modifiers) - 1, 0)
        except Exception as e:  # noqa: BLE001
            with bpy.context.temp_override(object=o, active_object=o):
                bpy.ops.object.modifier_move_to_index(modifier="rig", index=0)
print(f"rigged {len(objs)} objects in {time.time() - T0:.0f} s")
if a.save_rig:
    bpy.ops.wm.save_as_mainfile(filepath=a.save_rig, copy=True)
    print("saved rig", a.save_rig)

# ----------------------------------------------------------------------------- pose

mo = json.load(open(a.motion, encoding="utf-8"))
F = [np.array(f, dtype=np.float64) for f in mo["frames"]]
# synth order: nose, shL, shR, elL, elR, wrL, wrR, hipL, hipR, knL, knR, anL, anR
NOSE, SHL, SHR, ELL, ELR, WRL, WRR, HPL, HPR, KNL, KNR, ANL, ANR = range(13)


def to_b(p):  # synth (x left, y up, z fwd) -> Blender (x left, -y fwd, z up)
    return np.array([p[0], -p[2], p[1]])


rest_leg = np.linalg.norm(J["knee_r"] - J["hip_r"]) + np.linalg.norm(J["ankle_r"] - J["knee_r"])
SCALE = rest_leg / (0.44 + 0.43)
FLOOR_ANKLE = (J["ankle_l"][2] + J["ankle_r"][2]) / 2


def rot_between(u, v):
    u, v = unit(u), unit(v)
    q = Vector(u).rotation_difference(Vector(v))
    return np.array(q.to_matrix())


def frame_rot(lat, up):
    """Rotation taking rest (x lateral, z up) to the given lateral/up."""
    up = unit(up)
    lat = unit(lat - up * (lat @ up))
    fwd = np.cross(up, lat)
    Mt = np.stack([lat, fwd, up], axis=1)
    return Mt  # rest frame is identity: columns (1,0,0), (0,-1,0)x... see below


REST_FRAME = np.stack([np.array([1.0, 0, 0]), np.cross([0, 0, 1.0], [1.0, 0, 0]), np.array([0, 0, 1.0])], axis=1)


def trunk_rot(lat, up):
    return frame_rot(lat, up) @ REST_FRAME.T


def slerp_m(A, B, t):
    qa = Matrix(A.tolist()).to_quaternion()
    qb = Matrix(B.tolist()).to_quaternion()
    return np.array(qa.slerp(qb, t).to_matrix())


rest_head = {b[0]: np.array(b[1]) for b in BONES}
rest_tail = {b[0]: np.array(b[2]) for b in BONES}
TARGETS = {  # bone -> (from point, to point) in synth indices
    "thigh_l": (HPL, KNL), "shin_l": (KNL, ANL), "thigh_r": (HPR, KNR), "shin_r": (KNR, ANR),
    "upperarm_l": (SHL, ELL), "forearm_l": (ELL, WRL), "upperarm_r": (SHR, ELR), "forearm_r": (ELR, WRR),
}


def solve(fr):
    P = [to_b(x) for x in fr]
    hm = (P[HPL] + P[HPR]) / 2
    sm = (P[SHL] + P[SHR]) / 2
    up = sm - hm
    R = {}
    R["pelvis"] = trunk_rot(P[HPL] - P[HPR], up)
    R["chest"] = trunk_rot(P[SHL] - P[SHR], up)
    R["spine"] = slerp_m(R["pelvis"], R["chest"], 0.5)
    # Neck and head turn from the chest toward the nose (half each), so the gaze follows the motion.
    d_neck = R["chest"] @ (rest_tail["head"] - rest_head["neck"])
    rest_look = to_b(np.array([0, 1.6031, 0.1079])) - to_b(np.array([0, 1.4191, 0.0149]))  # synth standing nose - shoulder mid
    look = P[NOSE] - sm
    swing = rot_between(R["chest"] @ rest_look, look)
    R["neck"] = slerp_m(R["chest"], swing @ R["chest"], 0.5)
    R["head"] = swing @ R["chest"]
    del d_neck
    for name, _h, _t, par in BONES:
        if name in R:
            continue
        d_rest = rest_tail[name] - rest_head[name]
        carried = R[par] @ d_rest
        if name in TARGETS:
            i, j = TARGETS[name]
            R[name] = rot_between(carried, P[j] - P[i]) @ R[par]
        elif name.startswith("foot"):
            R[name] = rot_between(carried, d_rest) @ R[par]  # stays flat, facing forward
        else:  # hands follow the forearm
            R[name] = R[par]
    # Heads by forward kinematics from the root.
    pos = {"pelvis": hm * SCALE}
    for name, _h, _t, par in BONES:
        if par:
            pos[name] = pos[par] + R[par] @ (rest_head[name] - rest_head[par])
    ank = {s: pos[f"foot_{s}"] for s in ("l", "r")}
    planted = [s for s, k in (("l", ANL), ("r", ANR)) if fr[k][1] < 0.09]
    if planted:
        off = np.mean([to_b(fr[ANL if s == "l" else ANR]) * SCALE * np.array([1, 1, 0]) + np.array([0, 0, FLOOR_ANKLE]) - ank[s] for s in planted], axis=0)
    else:
        off = np.array([0, 0, 0.0])
    for k in pos:
        pos[k] = pos[k] + off
    return R, pos


pbs = rig.pose.bones
for pb in pbs:
    pb.rotation_mode = "QUATERNION"
A_rest = {b.name: b.matrix_local.copy() for b in arm_data.bones}
all_pos = []
for fi, fr in enumerate(F):
    R, pos = solve(fr)
    A_pose = {}
    for name, _h, _t, par in BONES:
        rot = Matrix(R[name].tolist()) @ A_rest[name].to_3x3()
        M = rot.to_4x4()
        M.translation = Vector(pos[name])
        A_pose[name] = M
        if par:
            L = (A_pose[par] @ A_rest[par].inverted() @ A_rest[name]).inverted() @ M
        else:
            L = A_rest[name].inverted() @ M
        loc, q, _sc = L.decompose()
        pb = pbs[name]
        pb.location = loc
        pb.rotation_quaternion = q
        pb.keyframe_insert("location", frame=fi + 1)
        pb.keyframe_insert("rotation_quaternion", frame=fi + 1)
    all_pos.append(np.array(list(pos.values())))
sc.frame_start, sc.frame_end = 1, len(F)
sc.render.fps = mo["fps"]
print(f"posed {len(F)} frames")

# ----------------------------------------------------------------------------- camera, floor, render

pts = np.concatenate(all_pos)
lo, hi = pts.min(0), pts.max(0)
lo[2] = 0.0
hi[2] = max(hi[2] + 0.12, 0.3)  # the head reaches past the neck joint
centre = (lo + hi) / 2
turn = a.turn if a.turn is not None else (60.0 if mo["view"] == "lateral" else 25.0)
cam = sc.camera
cam.data.sensor_fit = "VERTICAL"
fov_v = math.radians(28)
cam.data.angle_y = fov_v
tan_v = math.tan(fov_v / 2)
tan_h = tan_v * W / H
span_h = (hi[2] - lo[2]) * 1.22
span_w = max(hi[0] - lo[0], hi[1] - lo[1]) * 1.3
dist = max(span_h / 2 / tan_v, span_w / 2 / tan_h) + 0.25
t = math.radians(turn)
cam.location = Vector((centre[0] - dist * math.sin(t), centre[1] - dist * math.cos(t), centre[2] + 0.1))
cam.rotation_euler = (Vector(centre) - cam.location).to_track_quat("-Z", "Y").to_euler()

floor_me = bpy.data.meshes.new("floor")
floor_me.from_pydata([(-3, -3, 0.004), (3, -3, 0.004), (3, 3, 0.004), (-3, 3, 0.004)], [], [(0, 1, 2, 3)])
floor = bpy.data.objects.new("floor", floor_me)
sc.collection.objects.link(floor)
floor.is_shadow_catcher = True

try:
    sc.render.engine = "CYCLES"
except TypeError as e:
    print("engine", e)
prefs = bpy.context.preferences.addons["cycles"].preferences
for kind in ("OPTIX", "CUDA"):
    try:
        prefs.compute_device_type = kind
        prefs.get_devices()
        if any(d.type == kind for d in prefs.devices):
            for d in prefs.devices:
                d.use = d.type == kind
            sc.cycles.device = "GPU"
            print("gpu", kind)
            break
    except TypeError:
        continue
sc.cycles.samples = a.samples
sc.cycles.use_denoising = True
sc.render.film_transparent = True
sc.render.resolution_x, sc.render.resolution_y = W, H
sc.render.resolution_percentage = 100
sc.render.image_settings.file_format = "PNG"
sc.render.image_settings.color_mode = "RGBA"

want = [int(x) for x in a.frames.split(",")] if a.frames else list(range(len(F)))
for fi in want:
    path = os.path.join(a.out, f"{fi:04d}.png")
    if os.path.exists(path):
        continue
    t1 = time.time()
    sc.frame_set(fi + 1)
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print(f"frame {fi} {time.time() - t1:.1f} s")
print(f"done in {time.time() - T0:.0f} s")
