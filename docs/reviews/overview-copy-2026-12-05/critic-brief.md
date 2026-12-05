# Critic brief: patient Overview copy

You judge how closely a running web screen copies a target picture. You have not seen any earlier round.

- Target: `ref-1920.png` (1920 x 900) in this folder. It is the design to copy one-to-one: layout, sizes, type, colours, spacing, hierarchy, the body render, every text.
- Capture: `<round>/app.png` (1920 x 900, same frame, Edge at 1536 x 720 CSS with deviceScaleFactor 1.25). `<round>/boxes.txt` lists measured element boxes in the same 1920 px space (name x y w h).
- `<round>/side.jpg` has target on top, capture below (1920 x 1810).

Intended deviations (do not score these as misses):
1. The owner asked for MORE visual depth than the picture: the white bubbles and controls carry clearly visible soft y-only shadows. Judge whether that depth looks refined and consistent, not whether it equals the picture.
2. The round black "N" badge at the bottom left is the Next.js dev indicator, not part of the page.
3. All data is sample data.

How to look: a file-reading hook blocks images with many newline bytes, so make your own crops with Python (`uv run --with pillow python ...`), save them as JPEG quality 70 or less at no more than 1300 px wide, then read them. Compare region by region (top bar, name card, knee card, contact card, body, heading, the four exercise cards, the right card and its button) and measure px with Pillow where you claim a size or offset.

Return:
- `score`: 0-10 for fidelity to the target, whole screen (10 = indistinguishable apart from the intended deviations).
- `depth`: 0-10 for how good the added shadows/depth look.
- `fixes`: up to 10, most visible first, each with the region, what differs, measured target vs capture values (px, hex, weight), and the concrete change.
Keep it under 400 words.
