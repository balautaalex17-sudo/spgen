"""Lists the body-hd groups and joint landmarks (read-only).
blender --background --factory-startup --python blender/body-anim/probe.py -- <body-hd.blend>"""
import sys
from collections import Counter, defaultdict

import bpy
import numpy as np

blend = sys.argv[sys.argv.index("--") + 1]
bpy.ops.wm.open_mainfile(filepath=blend)
sc = bpy.context.scene
print("engine", sc.render.engine, "res", sc.render.resolution_x, sc.render.resolution_y, "cam", sc.camera and sc.camera.name)
groups = defaultdict(list)
nogroup = []
for o in bpy.data.objects:
    if o.type != "MESH":
        print("non-mesh", o.type, o.name)
        continue
    g = o.get("group")
    (groups[g] if g else nogroup).append(o)
tot = 0
for g, objs in sorted(groups.items(), key=lambda kv: str(kv[0])):
    n = sum(len(o.data.vertices) for o in objs)
    tot += n
    pts = np.concatenate([np.array([o.matrix_world @ v.co for v in o.data.vertices]) for o in objs])
    lo, hi = pts.min(0), pts.max(0)
    print(f"G {g:28s} objs={len(objs):3d} verts={n:7d} lo={np.round(lo,3)} hi={np.round(hi,3)}")
print("no group:", len(nogroup), [o.name for o in nogroup[:30]])
print("total verts", tot, "objects", len(bpy.data.objects))
print("collections", [(c.name, len(c.objects)) for c in bpy.data.collections])
print("parents", Counter(o.parent.name if o.parent else None for o in bpy.data.objects).most_common(5))
print("modifiers", Counter(m.type for o in bpy.data.objects for m in o.modifiers))
