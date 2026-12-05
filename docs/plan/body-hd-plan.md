# Plan: a detailed 3D human body for the Overview (Blender)

Written 2026-12-05. Status: plan only, nothing built. Target picture: the muscle figure in `docs/plan/inspo/goal-patient-dashboard.png`.

## Where we are

The Overview figure (`MuscleFigure`, `src/components/three/muscle-figure-scene.tsx`) draws `public/models/anatomy-male.glb` (open-anatomy-3d, built from BodyParts3D, CC BY 4.0). Measured from the file today:

| | Now |
|---|---|
| File | 7.6 MB, meshopt + quantized |
| Triangles | 1.03M |
| Muscles | 41 merged groups (`quadriceps_l`, `hand_muscles_r`, `chest_muscles_l` ...) |
| Bones | 28 merged groups (`skull`, `ribs_l`, `foot_r` ...) |
| Face | none: a bare skull with teeth, no facial muscles |
| Materials, UVs, textures | none: only `POSITION` + `NORMAL`; colours set in code (5 hashed reds, ivory bone) |

Why it looks worse than the reference: the reference shows separate muscles with visible fibre striation, white tendons and sheaths (linea alba, rectus sheath, knee and ankle retinacula), a muscled face with eyes, and soft occlusion in the creases. Ours shows smooth red blobs, because each muscle group is one merged mesh with one flat colour. Most of the gap is shading and separation, not polygon count.

Screen budget: the figure box is 358 x 846 stage px. At Alex's window (1528 x 716 CSS, 1.25 scale) the body is about 1,050 device px tall at zoom 0 and about 1,700 at zoom 2 (the max). That is roughly 1 px per mm of body at the closest zoom, so more triangles than today buy nothing; detail has to come from normal maps and shading.

## Route (and what won't work)

- Modelling a body by script, or `generate_3d` in the Blender MCP, cannot reach the reference: it gives one fused object with no named muscles, so no markers, no highlight and no anatomy.
- The realistic route: go back to the same source (BodyParts3D 4.0, `isa_BP3D_4.0_obj_99.zip`, 136 MB) at per-muscle granularity, shade and bake it in Blender from a script kept in this repo, export a new GLB with textures.
- Licence: staying on BodyParts3D keeps CC BY 4.0 and the credit line already in `public/models/ATTRIBUTION.md` (add "Re-grouped, shaded and baked for spgen"). Z-Anatomy is CC BY-SA 4.0 (share-alike: the GLB would have to ship under BY-SA) and some of its parts are NC; it is not the default.

## Contracts the new model keeps

Breaking any of these breaks markers, `/dev/pose-check` (13 points) or the bone renders:

- Same coordinate frame and proportions: metres, y up, x = the person's left, feet at y 0. Marker anchors in `overview.tsx` and `model.ts` stay valid.
- Same top-level groups: `skin`, `skeleton`, `muscles` (plus `organs`, `vessels`, `nerves` if kept). Each muscle is a child mesh with a stable snake_case name.
- Framing constants `LOOK_Y` 0.785 and `BASE_DIST` 3.71 still frame head to feet.
- It ships as a new file, `public/models/anatomy-male-hd.glb`, behind one constant in `muscle-figure-scene.tsx`. `anatomy-scene.tsx`, `/dev/pose-check` and `/dev/render-knee` keep the old file until each is checked. Other sessions edit `overview.tsx`: this plan does not touch it.

## Phases

All Blender work is one script, `blender/body-hd/build.py` in this worktree (functions kept in `bpy.app.driver_namespace` when run through the MCP), so the .blend can be rebuilt. It runs headless (`blender.exe --background --python ... -- <step>`); the Blender MCP is only for looking at results, and needs Alex to open Blender and click "Start MCP Server" first (it is not running now).

### 1. Source and count (about 2 h)
- Download the BodyParts3D 4.0 OBJ zip and parts lists into a scratch folder outside the repo (untrusted data, own folder).
- Read `isa_parts_list_e.txt` and count what exists: individual muscles, facial muscles, eyeballs, tendons and aponeuroses, retinacula. The pages read today do not say, so this count decides the scope of phase 2.
- Write `blender/body-hd/catalog.json`: FMA id to structure name, side, group, and a short Romanian label for markers. Start from open-anatomy-3d's `pipeline/catalog.mjs` rules (MIT), split into single muscles instead of merging.

### 2. Geometry (about 2 h)
- Import every kept OBJ, convert mm/Z-up to m/Y-up exactly as open-anatomy-3d did (check by overlaying the old GLB: bounding boxes within 2 mm).
- Keep the full-resolution copy as the high-poly bake source (about 6.4M triangles).
- Low-poly copy: weld, recompute normals, decimate per structure with a budget (face, hands and feet get more): total 1.0 to 1.4M triangles.
- Smart UV Project per structure, pack into atlases by layer: muscles, tendons, bone.

### 3. Look (about 3 h): the gate
- Muscle shader: fibre striation along each muscle's long axis (principal axis of its vertices, or origin to insertion), a few close reds as today, a slight sheen; tendons and sheaths ivory with fine fibres; bone ivory with faint pores.
- Lighting matched to the reference: soft key from top left, no hard shadows.
- Gate render, one region only: the right knee and thigh (the patient's knee), as a still at Alex's real size, side by side with the same crop of the reference. Then the whole figure at zoom 0 in the Overview capture. Alex picks or corrects before phase 4. Up to 3 critic rounds if he asks for a loop.

### 4. Export (about 3 h), rewritten after phase 1
The source turned out to be 2.06M triangles at full resolution, so there is no higher-detail copy to bake a normal map from: all the surface detail is the procedural fibre shader. Two ways to carry it to the browser (Alex picks at the gate):
- **A. Fibre shader in three.js, no UVs (recommended):** each muscle's node rotation already holds its fibre axis (local Z), so a small `onBeforeCompile` patch on `MeshStandardMaterial` draws the same stretched noise in object space, plus the ivory tendon ends from the local Z extent. AO baked in Blender into vertex colours (`COLOR_0`). Smallest file, no unwrap.
- **B. Baked textures:** Smart UV unwrap of about 580 objects into atlases, bake colour and AO (and a normal map from the bump), ship 2048 KTX2 atlases. Closer to the Blender render, bigger download, slower build.
- Either way: decimate to about 1.2M triangles (hands and feet kept denser), export glTF with each structure as a named node under `skeleton` / `muscles` / `tendons` and `extras.group` set, meshopt compress (check current `gltf-transform` docs first). Budget at most 15 MB, loaded after the page shows its placeholder.

### 5. Into the app (about 2 h)
- Swap the model constant; use the GLB's own materials instead of the hashed reds.
- The picked marker's muscle gets the one meaningful colour (lime) as a tint, nothing else coloured.
- Patient app and `/terapeut` both use `MuscleFigure`, so both get it.

### 6. Checks (about 1 h)
- `/dev/pose-check` still finds all 13 points if it moves to the new file; until then it keeps the old one.
- `work/goal/compare.py` on `/terapeut` (it is a pixel copy of the reference: boxes must not move).
- `work/goal/components-check.mjs` and `interact-app.mjs` (zoom, rotate, marker clicks).
- Load time and frame rate on his GPU (Playwright with `--use-angle=d3d11`), captures at 1528 x 716, scale 1.25.

Rough total: 12 to 14 hours of build time, with one stop at the phase 3 gate.

## Progress log

2026-12-05, phases 1-3 done up to the gate (boards in `docs/reviews/body-hd-2026-12-05/`):
- Source counted: the BodyParts3D 4.0 is-a archive (`isa_BP3D_4.0_obj_99.zip`, 2,234 meshes) has single muscles and muscle heads (vastus lateralis, the deltoid parts, the biceps heads), eyes and a few tendons (iliotibial tract, calcaneal tendon, wrist retinacula, linea alba). It has **no facial muscles, no rectus abdominis, no internal oblique or transversus, no patellar ligament**.
- `blender/body-hd/select.py` picks 313 muscles, 7 tendon structures and 244 bones and cartilages (teeth, trachea and thyroid cartilage included), each tagged with its old group (`quadriceps_r` ...) so the markers and `src/lib/data/catalog.ts` keep working.
- `blender/body-hd/build.py` imports them (1.98M triangles at source resolution, far below the 6.4M the attribution counts for the whole dataset), aligns them to the old model (femur centres within 1 mm), and models the missing rectus abdominis (4 bellies and 3 tendinous intersections per side, shaped from the linea alba and the costal cartilages) and the patellar ligaments. Those objects carry `added = True`; ATTRIBUTION must say they were modelled for spgen.
- Look: fibre noise along each muscle's long axis, ivory tendon ends, AO, warm bone. Cycles on the RTX 4060, about 15 s for both stills.
- Fit checked group by group against the old GLB's node boxes (`build.py --steps boxes`): bones and most muscle groups within 0-2 mm. The remaining differences are grouping choices (calf, chest), not geometry. One BodyParts3D mesh named "right flexor pollicis brevis" sits in the left hand; the build sets every group's side from the geometry.
- Known gaps from the source: no face (skull shows), dark slits beside the lower spine (no thoracolumbar fascia).
- Still open: the old app figure looks wider than the new render with the same camera numbers, although the bones match. Measure the canvas in the browser in phase 5.

2026-12-05, after Alex's look notes:
- Colour matched to the reference (muscle percentiles p5..p95 from `work/goal/ref-1536.png`, ivory median #dbcdb8). White lines: per-vertex attribute `lines` (seams within 1.2-3.2 mm of a neighbour or bone, plus the oblique, trapezius and latissimus aponeuroses), mixed with the tendon ends in the muscle shader.
- Face: a procedural face (patches ray-cast onto the skull) was called "terrible" and "doesn't look like original". It sits behind `--face procedural`; the default is no face (skull, eyes and ears removed). Proposed instead: Z-Anatomy's sculpted face muscles (`MuscularSystem100.fbx`, CC BY-SA 4.0, share-alike), waiting for Alex's OK.
- Pose: `spread_limbs` turns each arm 7° about the shoulder and each leg 3° about the hip (`--arms`, `--legs`), with a ramp from the joint and a falloff for trunk muscles that cross it. 17° pushed the hands out of the frame. The turn is in `pose.json`: marker anchors on the limbs need the same turn in phase 5.

## Open choices (defaults in bold)

1. What "very detailed" means: **separate muscles plus the fibre and tendon look, no skin layer**; or also a translucent skin over the muscles.
2. Head: **facial muscles and eyes, as in the reference** (if phase 1 finds them in the source); or keep the skull.
3. Screens: **both `/app` and `/terapeut`**; or the patient app only.
4. Where detail lives (reopened at the gate, see phase 4): **A, the fibre shader in three.js with AO in vertex colours**; or B, baked texture atlases.
