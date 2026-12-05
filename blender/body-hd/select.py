"""Pick the BodyParts3D 4.0 (isa tree) elements for the detailed Overview body.

Input: the BodyParts3D text lists (isa_element_parts.txt, isa_inclusion_relation_list.txt)
in a folder passed as argv[1]. Output: blender/body-hd/selection.json, one entry per mesh:
  fj     element file id (FJxxxx[M].obj)
  name   BodyParts3D English name
  key    snake_case mesh name, side suffix _l / _r
  layer  muscles | skeleton | tendons
  group  the old anatomy-male.glb structure it belongs to (quadriceps_r ...), so markers and
         src/lib/data/catalog.ts keep working, or null

Classification walks the is-a tree up from each element's own concept (the concept whose only
element is that file): tendon (FMA9721), muscle organ (FMA5022), bone organ (FMA5018),
cartilage organ (FMA55107). Muscle heads and parts ("long head of right biceps femoris") sit
outside "muscle organ" in the is-a tree, so they are picked up by name.

Run:  python -I blender/body-hd/select.py <bp3d folder>
"""
import collections
import json
import os
import re
import sys

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "selection.json")


def rows(f):
    with open(os.path.join(SRC, f), encoding="utf-8") as fh:
        return [l.split("\t") for l in fh.read().splitlines()[1:] if l.strip()]


by_c = collections.defaultdict(set)
cname = {}
for c, n, fj in rows("isa_element_parts.txt"):
    by_c[c].add(fj)
    cname[c] = n
parents = collections.defaultdict(set)
for p, pn, c, cn in rows("isa_inclusion_relation_list.txt"):
    parents[c].add(p)

ROOTS = [("FMA9721", "tendon"), ("FMA5022", "muscle"), ("FMA5018", "bone"), ("FMA55107", "cartilage")]


def ancestors(c):
    seen, st = {c}, [c]
    while st:
        for p in parents.get(st.pop(), ()):
            if p not in seen:
                seen.add(p)
                st.append(p)
    return seen


own = collections.defaultdict(list)
for c, s in by_c.items():
    if len(s) == 1:
        own[next(iter(s))].append(c)

# A few left/right pairs have no side-specific concept, only one concept holding both files
# ("external intercostal muscle": FJ1451 right, FJ1451M left, the M files being the mirrored left).
SHARED = {"external intercostal muscle"}
for c, s in by_c.items():
    if cname[c] in SHARED:
        for fj in s:
            if fj not in own:
                own[fj].append(c)
                cname[f"{c}:{fj}"] = ("left " if fj.endswith("M") else "right ") + cname[c]
                own[fj] = [f"{c}:{fj}"]
                parents[f"{c}:{fj}"] = {c}

# Hidden inside the head, neck or trunk, or too small to matter at this size.
SKIP = re.compile(
    r"(inferior|superior|medial|lateral) (rectus|oblique)$|levator palpebrae|tarsal plate|ossicle|malleus|incus|stapes|tensor tympani|stapedius|"
    r"pharyn|laryn|arytenoid|cricoid|cuneiform cartilage|corniculate|epiglott|vocal|"
    r"tongue|glossus|palatini|palatopharyng|palatoglossus|uvula|nasal cartilage|alar cartilage|hyoid bone|thyrohyoid|stylohyoid|"
    r"intervertebral disk|papillary|retina|cricothyroid|intermediate tendon|coccygeus|levator ani|sphincter|diaphragm",
    re.I,
)
PART = re.compile(r"\b(head|part|belly)s? of ", re.I)
NOT_MUSCLE = re.compile(r"arter|vein|nerve|branch|lobe|gyrus|nucleus|bone|vertebra|ligament", re.I)
TENDON_NAMES = re.compile(r"calcaneal tendon|iliotibial tract|retinaculum|long plantar ligament|linea alba", re.I)
# Muscles and bone parts that sit outside "muscle organ" / "bone organ" in the is-a tree.
MUSCLE_NAMES = re.compile(r"rectus femoris|vastus|set of (dorsal interossei|palmar interossei|lumbricals) of", re.I)
# Head parts that are in the data: eyes (layer eyes), nose cartilage and the ears (layer face).
FACE_NAMES = re.compile(r"\b(sclera|iris|lens)$|nasal cartilage$|major alar cartilage$|^external ear$", re.I)
BONE_NAMES = re.compile(r"manubrium|body of sternum|xiphoid|costal cartilage|^trachea$|^thyroid cartilage$|tooth$", re.I)

# Old structure groups (anatomy-male.glb) by name rule, checked in order.
GROUPS = [
    (r"rectus femoris|vastus|sartorius", "quadriceps"),
    (r"biceps femoris|semitendinosus|semimembranosus", "hamstrings"),
    (r"adductor (longus|brevis|magnus|minimus)|gracilis|pectineus", "adductors"),
    (r"gluteus|piriformis|gemellus|obturator|quadratus femoris|tensor fasciae", "gluteal"),
    (r"psoas|iliacus", "iliopsoas"),
    (r"gastrocnemius|soleus|plantaris|popliteus|calcaneal tendon", "calf"),
    (r"tibialis|fibularis|extensor digitorum longus|extensor hallucis longus|flexor digitorum longus|flexor hallucis longus", "shin_muscles"),
    (r"of (right|left) foot|hallucis|flexor accessorius|digitorum brevis|plantar", "foot_muscles"),
    (r"deltoid", "deltoid"),
    (r"trapezius", "trapezius"),
    (r"supraspinatus|infraspinatus|teres minor|subscapularis", "rotator_cuff"),
    (r"teres major|latissimus|rhomboid|levator scapulae|serratus posterior|erector|spinalis|longissimus|iliocostalis|multifidus|rotator|semispinalis|interspinal|intertransvers|quadratus lumborum|splenius", "back_muscles"),
    (r"pectoralis|subclavius|serratus anterior", "chest_muscles"),
    (r"biceps brachii|brachialis|triceps|coracobrachialis|anconeus", "upper_arm_muscles"),
    (r"pollicis|digiti minimi (brevis )?of (right|left) hand|interosse|lumbrical|palmaris brevis", "hand_muscles"),
    (r"carpi|digitorum|pronator|supinator|brachioradialis|palmaris longus|indicis|extensor digiti minimi|retinaculum of (right|left) wrist", "forearm_muscles"),
    (r"intercostal|levatores costarum|subcostal|transversus thoracis", "intercostals"),
    (r"rectus abdominis|external oblique|internal oblique|transversus abdominis|pyramidalis|cremaster", "abdominal_muscles"),
    (r"sternocleidomastoid|sternothyroid|scalen|longus colli|longus capitis|platysma|hyoid|digastric|omohyoid|rectus capitis|obliquus capitis", "neck_muscles"),
    (r"iliotibial", "gluteal"),
    (r"linea alba", "abdominal_muscles"),
]
BONE_GROUPS = [
    (r"femur", "femur"), (r"patella", "patella"), (r"tibia|fibula", "lower_leg"), (r"humerus", "humerus"),
    (r"radius|ulna", "forearm"), (r"scapula", "scapula"), (r"clavicle", "clavicle"),
    (r"carpal|metacarp|phalanx of (right|left) (thumb|(index|middle|ring|little) finger)|scaphoid|lunate|triquetr|pisiform|trapezi|trapezoid|capitate|hamate|sesamoid bone of (right|left) hand", "hand"),
    (r"tars|metatars|calcane|talus|navicular|cuboid|cuneiform bone|toe|hallux|sesamoid bone of (right|left) foot", "foot"),
    (r"rib\b|costal cartilage", "ribs"), (r"sternum|manubrium|xiphoid|body of sternum", "sternum"),
    (r"cervical vertebra|atlas|axis", "spine_cervical"), (r"thoracic vertebra", "spine_thoracic"),
    (r"lumbar vertebra", "spine_lumbar"), (r"sacrum|coccyx|hip bone|ilium|ischium|pubis", "pelvis"),
    (r"mandible", "mandible"), (r"tooth$", "teeth"), (r"trachea|thyroid cartilage", "neck_cartilage"),
]


def side(name):
    return "_r" if re.search(r"\bright\b", name) else "_l" if re.search(r"\bleft\b", name) else ""


def key_of(name):
    base = re.sub(r"\b(right|left)\b", "", name.lower())
    base = re.sub(r"[^a-z0-9]+", "_", base).strip("_")
    return base + side(name)


CENTRAL = {"teeth", "pelvis", "abdominal_muscles", "sternum", "skull", "mandible"}


def group_of(name, rules):
    for pat, g in rules:
        if re.search(pat, name, re.I):
            return g if g in CENTRAL else g + side(name)
    return None


out, seen_keys = [], set()
for fj in sorted(own):
    # Several concepts can own one file ("body of organ" and "body of sternum"): name it after
    # the most specific one (deepest in the is-a tree), classify by all of them.
    c = max(own[fj], key=lambda c: (len(ancestors(c)), len(cname[c])))
    name = cname[c]
    anc = set().union(*(ancestors(x) for x in own[fj]))
    cls = next((v for k, v in ROOTS if k in anc), None)
    if cls is None and PART.search(name) and not NOT_MUSCLE.search(name):
        cls = "muscle"
    if cls is None and MUSCLE_NAMES.search(name):
        cls = "muscle"
    if cls is None and BONE_NAMES.search(name):
        cls = "bone"
    if TENDON_NAMES.search(name):
        cls = "tendon"
    if FACE_NAMES.search(name):
        cls = "eye" if re.search(r"sclera|iris|lens$", name) else "face"
    if cls is None or (SKIP.search(name) and cls not in ("eye", "face")):
        continue
    layer = {"muscle": "muscles", "tendon": "tendons", "bone": "skeleton", "cartilage": "skeleton", "eye": "eyes", "face": "face"}[cls]
    if name in ("trachea", "thyroid cartilage"):
        cls = "cartilage"  # fills the gap between the neck straps
    if cls == "cartilage" and "costal" not in name and name not in ("trachea", "thyroid cartilage"):
        continue
    key = key_of(name)
    if key in seen_keys:
        key = f"{key}_{fj.lower()}"
    seen_keys.add(key)
    group = group_of(name, BONE_GROUPS if layer == "skeleton" else GROUPS)
    if layer in ("eyes", "face"):
        group = "head"
    if layer == "skeleton" and group is None and re.search(r"skull|cranial|frontal bone|parietal|occipital|temporal bone|sphenoid|ethmoid|zygomatic bone|maxilla|nasal bone|lacrimal|palatine|vomer|concha", name, re.I):
        group = "skull"
    out.append({"fj": fj, "name": name, "key": key, "layer": layer, "group": group})

with open(OUT, "w", encoding="utf-8") as fh:
    json.dump(out, fh, indent=1)
cnt = collections.Counter(e["layer"] for e in out)
print(OUT, dict(cnt), "no group:", sum(1 for e in out if e["group"] is None))
for e in out:
    if e["group"] is None:
        print("  ungrouped", e["layer"], e["name"])
