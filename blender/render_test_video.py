"""Renders the "You" mannequin doing the faulty single-leg squat, front camera, as a
JPEG sequence: test footage for /demo (tracking -> recorded rep -> replay) without a person.

    blender --background blender/mannequin.blend --python blender/render_test_video.py -- <out_dir>

then encode, for example:
    ffmpeg -framerate 30 -i <out_dir>/%04d.jpg -c:v libx264 -pix_fmt yuv420p squat.mp4
"""
import os
import sys

import bpy

out_dir = sys.argv[sys.argv.index("--") + 1]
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
cam.location = (0, -3.6, 1.0)
cam.data.lens = 30
ns["_look_at"](cam, (0, 0, 0.85))
os.makedirs(out_dir, exist_ok=True)

curve = ns["squat_curve"]()
for i, s in enumerate(curve):
    ns["pose_static"](you, ns["squat_spec"](s, fault=True))
    scene.render.filepath = os.path.join(out_dir, f"{i:04d}.jpg")
    bpy.ops.render.render(write_still=True)
print("rendered", len(curve), "frames to", out_dir)
