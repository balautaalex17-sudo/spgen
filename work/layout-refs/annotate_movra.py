# Annotated Movra shot: numbered parts + legend mapping each part to the 401-486 board.
import sys
from PIL import Image, ImageDraw, ImageFont

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB")
W = 1100
im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
k = W / 1200  # marks below are in the 1200-wide check copy's px

F = "C:/Windows/Fonts/segoeui.ttf"
FB = "C:/Windows/Fonts/segoeuib.ttf"
num_f = ImageFont.truetype(FB, 20)
txt_f = ImageFont.truetype(F, 19)
bold_f = ImageFont.truetype(FB, 19)
head_f = ImageFont.truetype(FB, 24)

LIME, INK = (243, 255, 71), (18, 24, 24)
marks = [
    (1, 690, 520),  # mannequin
    (2, 520, 742),  # connector
    (3, 160, 712),  # big number
    (4, 296, 786),  # 10-step scale
    (5, 160, 860),  # 7 bars
    (6, 1000, 870),  # phone slider
    (7, 250, 150),  # title
]
d = ImageDraw.Draw(im)
for n, x, y in marks:
    x, y = x * k, y * k
    r = 17
    d.ellipse([x - r, y - r, x + r, y + r], fill=LIME, outline=INK, width=3)
    d.text((x, y + 1), str(n), font=num_f, fill=INK, anchor="mm")

legend = [
    ("1", "Manechinul alb", "corpul nostru 3D, randat alb mat. Pe tablă nu e niciun manechin: 404 are mușchi și schelet, 445 e din plăci plate."),
    ("2", "Linia spre card", "linia pe care o au deja markerele corpului din centru (ideea de la 444)."),
    ("3", "Cifra mare 9/10", "204 NumberFlow (deja ales)."),
    ("4", "Scara în 10 pași", "406 Tremor Category Bar, refăcută cu 10 pastile (ea are 3 zone)."),
    ("5", "Ultimele 7 check-in-uri", "bare desenate de mână: nimic de pe tablă nu seamănă destul."),
    ("6", "Telefonul: check-in cu glisor", "470 SmoothUI Scrubber (intră direct), 468 Ruler Picker sau 441 Liquid Slider."),
    ("7", "Titlul uriaș", "e textul studiului de caz; la noi, o propoziție cu concluzia, de ex. „Durerea a scăzut la jumătate.”"),
]
pad, lh = 28, 30
leg_h = pad * 2 + 40 + len(legend) * (lh * 2 + 6)
sheet = Image.new("RGB", (W, im.height + leg_h), (240, 240, 236))
sheet.paste(im, (0, 0))
d = ImageDraw.Draw(sheet)
y = im.height + pad
d.text((pad, y), "Movra (Dribbble 604): părțile și ce folosim pentru fiecare", font=head_f, fill=INK)
y += 46
for n, title, body in legend:
    r = 15
    d.ellipse([pad, y + 2, pad + 2 * r, y + 2 + 2 * r], fill=LIME, outline=INK, width=2)
    d.text((pad + r, y + r + 3), n, font=num_f, fill=INK, anchor="mm")
    d.text((pad + 46, y), title, font=bold_f, fill=INK)
    d.text((pad + 46, y + lh), body, font=txt_f, fill=(63, 68, 67))
    y += lh * 2 + 6
sheet.save(out, quality=86)
print(sheet.size)
