"""Renders the "You" mannequin doing a faulty rep as a JPEG sequence: test footage for
/demo (tracking -> live mannequin -> recorded rep -> replay) without a person.

    blender --background blender/mannequin.blend --python blender/render_test_video.py -- <out_dir> [squat|taps]

squat: camera in front. taps: camera low, about 45 degrees from the head end (as the app asks).
Then encode, for example:
    ffmpeg -framerate 30 -i <out_dir>/%04d.jpg -c:v libx264 -pix_fmt yuv420p squat.mp4
"""
import os
import sys

import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1 :]
out_dir = args[0]
exercise = args[1] if len(args) > 1 else "squat"
src = os.path.join(os.path.dirname(os.path.abspath(__file__)), "mannequin.py")
ns = {"__file__": src, "__name__": "mannequin"}
exec(compile(open(src, encoding="utf-8").read(), src, "exec"), ns)

you = bpy.data.objects["You"]
for ob in bpy.data.objects:
    if ob.name.startswith("Coach"):
        ob.hide_render = True
cam = ns["preview_stage"]()
scene = bpy.context.scene
scene.render.resolution_x, scene.render.resolution_y = 960, 540
scene.eevee.taa_render_samples = 8
you.location = (0, 0, 0)

if exercise == "squat":
    specs = [ns["squat_spec"](s, fault=True) for s in ns["squat_curve"]()]
    cam.location = (0, -3.6, 1.0)
    cam.data.lens = 30
    ns["_look_at"](cam, (0, 0, 0.85))
else:
    specs = ns["taps_specs"](you, fault=True)[0]
    ns["pose_static"](you, specs[0])
    bpy.context.view_layer.update()
    bone = lambda n: you.matrix_world @ you.pose.bones[n].head
    head, feet = bone("head"), (bone("foot_L") + bone("foot_R")) / 2
    along = Vector((head.x - feet.x, head.y - feet.y, 0)).normalized()
    side = Vector((-along.y, along.x, 0))
    mid = (head + feet) / 2
    cam.location = head + along * 1.9 + side * 1.9 + Vector((0, 0, 0.45 - head.z))
    cam.data.lens = 26
    ns["_look_at"](cam, (mid.x, mid.y, 0.3))

os.makedirs(out_dir, exist_ok=True)
for i, spec in enumerate(specs):
    ns["pose_static"](you, spec)
    scene.render.filepath = os.path.join(out_dir, f"{i:04d}.jpg")
    bpy.ops.render.render(write_still=True)
print("rendered", len(specs), exercise, "frames to", out_dir)
