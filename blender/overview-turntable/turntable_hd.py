"""Turntable of the detailed body (blender/body-hd, built in the "3D Blender human body for overview page"
session) for the Overview prototypes 604-606 (2026-12-05). Alex: "No new blender manechin use the one from
other chat". Opens that session's saved .blend read-only (never saves it), keeps its look, camera lens
and lights, and orbits the camera like its render(turn=...). Per frame it writes:
  body-XX.png          the body in its own look
  mask-<name>-XX.png   white where a region shows, black elsewhere (occlusion kept), for live tinting:
                       "knee" = a soft sphere around the right knee, others = a muscle group (object "group" prop)

  blender --background --factory-startup --python blender/overview-turntable/turntable_hd.py -- \
      --blend <body-hd.blend> --out <dir> [--frames 24] [--size 537x1269] [--samples 64] \
      [--masks knee,quadriceps_r,gluteal_r,hamstrings_r,calf_r]
"""

import argparse
import math
import re
import os
import sys

import bpy
from mathutils import Vector

p = argparse.ArgumentParser()
p.add_argument("--blend", required=True)
p.add_argument("--out", required=True)
p.add_argument("--frames", type=int, default=24)
p.add_argument("--size", default="537x1269")  # 1.5x the MuscleFigure box (358 x 846 stage px)
p.add_argument("--samples", type=int, default=64)
p.add_argument("--masks", default="knee,quadriceps_r,gluteal_r,hamstrings_r,calf_r")
p.add_argument("--knee", default="-0.092,-0.035,0.445", help="right knee centre, Blender world (m)")
p.add_argument("--only", default="", help="comma list of frame numbers to render (default all)")
p.add_argument("--no-body", action="store_true", help="masks only (re-render a mask without the body pass)")
p.add_argument("--exclude", default="iliotibial|tensor fasciae|tensor_fasciae", help="regex: objects left out of every group mask (the body-hd gluteal group also holds the IT band and TFL)")
a = p.parse_args(sys.argv[sys.argv.index("--") + 1 :])
os.makedirs(a.out, exist_ok=True)
W, H = (int(v) for v in a.size.split("x"))
MASKS = [m for m in a.masks.split(",") if m]
KNEE = Vector(float(v) for v in a.knee.split(","))

bpy.ops.wm.open_mainfile(filepath=a.blend)
sc = bpy.context.scene
vl = bpy.context.view_layer


def use_gpu():  # same as blender/body-hd/build.py (preferences are not saved from a background run)
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for kind in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = kind
            prefs.get_devices()
            devs = [d for d in prefs.devices if d.type == kind]
            if devs:
                for d in prefs.devices:
                    d.use = d.type == kind
                sc.cycles.device = "GPU"
                print("gpu", kind)
                return
        except TypeError:
            continue
    print("gpu: none")


use_gpu()
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = W, H, 100
sc.render.film_transparent = True
sc.render.image_settings.file_format = "PNG"
sc.render.image_settings.color_mode = "RGBA"
cam = sc.camera
CAM_Y, DIST = 0.785, 3.71  # glTF frame, as build.py's render("figure-2x", ...)

# Mask materials (emission only, used as a view-layer override).
def emission_mat(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    em = nt.nodes.new("ShaderNodeEmission")
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return m, nt, em


KNEE_MAT, nt, em = emission_mat("MaskKnee")
geo = nt.nodes.new("ShaderNodeNewGeometry")
squash = nt.nodes.new("ShaderNodeVectorMath")
squash.operation = "MULTIPLY"
squash.inputs[1].default_value = (1.0, 1.0, 0.7)  # longer along the leg
dist = nt.nodes.new("ShaderNodeVectorMath")
dist.operation = "DISTANCE"
dist.inputs[1].default_value = (KNEE.x, KNEE.y, KNEE.z * 0.7)
rng = nt.nodes.new("ShaderNodeMapRange")
rng.inputs["From Min"].default_value = 0.025
rng.inputs["From Max"].default_value = 0.105
rng.inputs["To Min"].default_value = 1.0
rng.inputs["To Max"].default_value = 0.0
nt.links.new(geo.outputs["Position"], squash.inputs[0])
nt.links.new(squash.outputs["Vector"], dist.inputs[0])
nt.links.new(dist.outputs["Value"], rng.inputs["Value"])
nt.links.new(rng.outputs["Result"], em.inputs["Strength"])

GROUP_MAT, nt2, em2 = emission_mat("MaskGroup")
attr = nt2.nodes.new("ShaderNodeAttribute")
attr.attribute_type = "OBJECT"
attr.attribute_name = "mask"
nt2.links.new(attr.outputs["Fac"], em2.inputs["Strength"])

meshes = [o for o in bpy.data.objects if o.type == "MESH" and not o.hide_render]
EXCL = re.compile(a.exclude, re.I) if a.exclude else None
print("excluded from group masks", sorted(o.name for o in meshes if EXCL and EXCL.search(o.name)))
groups = {}
for o in meshes:
    groups.setdefault(o.get("group") or "", []).append(o)
print("groups found", {k: len(v) for k, v in groups.items() if k in MASKS})

look = (sc.view_settings.view_transform, sc.view_settings.look, sc.cycles.samples, sc.cycles.use_denoising)


def shoot(path, override=None, samples=None):
    vl.material_override = override
    if override is None:
        sc.view_settings.view_transform, sc.view_settings.look, sc.cycles.samples, sc.cycles.use_denoising = look
    else:
        sc.view_settings.view_transform, sc.view_settings.look = "Standard", "None"
        sc.cycles.samples, sc.cycles.use_denoising = samples or 8, False
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)


only = {int(v) for v in a.only.split(",") if v}
for i in range(a.frames):
    if only and i not in only:
        continue
    t = math.radians(360 * i / a.frames)
    # glTF frame: front camera at +z; orbit toward the person's right (-x), as build.py render(turn=...).
    g = (-DIST * math.sin(t), CAM_Y, DIST * math.cos(t))
    cam.location = Vector((g[0], -g[2], g[1]))
    cam.rotation_euler = (math.radians(90), 0, -t)
    if not a.samples:
        pass
    sc.cycles.samples = a.samples
    look = (look[0], look[1], a.samples, look[3])
    if not a.no_body:
        shoot(os.path.join(a.out, f"body-{i:02d}.png"))
    for name in MASKS:
        if name == "knee":
            shoot(os.path.join(a.out, f"mask-knee-{i:02d}.png"), KNEE_MAT)
        else:
            for o in meshes:
                o["mask"] = 1.0 if (o.get("group") or "") == name and not (EXCL and EXCL.search(o.name)) else 0.0
            shoot(os.path.join(a.out, f"mask-{name}-{i:02d}.png"), GROUP_MAT)
    print("frame", i, flush=True)
print("done", a.out)
