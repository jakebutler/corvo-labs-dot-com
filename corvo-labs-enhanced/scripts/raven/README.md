# Raven asset pipeline

The raven on the site comes from one model sheet (`model-sheet.png`, 12 poses). These
scripts turn it into everything the components use:

| Output | Used by | Script |
| --- | --- | --- |
| `public/raven/<pose>.webp` and `<pose>@2x.webp` | `<Raven pose="…" />` (`src/components/raven`) | `extract.py` |
| `public/raven/flight/{body,wing,wing-far,legs,shadow}.webp` | the homepage flight (`src/components/letterpress/hero-raven.tsx`) | `flight.py` |
| `public/raven/flight/{wings,front}.webp`, `src/components/raven/wings.json` | the drawn wings and the head-on turn of that flight | `wings.py` |
| `src/components/letterpress/raven-mark.json` | the masthead mark (`raven-mark.tsx`) | `mark.py` |

```bash
python3 -m venv .venv && .venv/bin/pip install pillow numpy scipy potracer

# 0. upscale the sheet 4x. Real-ESRGAN runs locally; get the ncnn build for your OS from
#    https://github.com/xinntao/Real-ESRGAN/releases (the x4plus model keeps the paper grain;
#    the anime model flattens it).
realesrgan-ncnn-vulkan -i scripts/raven/model-sheet.png -o /tmp/sheet-4x.png -n realesrgan-x4plus -s 4

# 1. cut the poses out (transparent, contact shadows kept). From a 4x sheet each pose gets a
#    rig-sized texture and a @2x one; from the original sheet, only the rig-sized one.
.venv/bin/python scripts/raven/extract.py /tmp/sheet-4x.png /tmp/raven-cut
cp /tmp/raven-cut/*.webp public/raven/

# 2. cut the three-quarter pose into flight pieces (writes _poses.jpg to check them)
.venv/bin/python scripts/raven/flight.py /tmp/raven-cut /tmp/raven-flight
cp /tmp/raven-flight/*.webp public/raven/flight/

# 2b. draw the flight sheet: spread wings and the head-on turn (writes _wings.jpg to check them;
#     flight-sheet.jpg here is a copy of it)
.venv/bin/python scripts/raven/wings.py /tmp/raven-cut /tmp/raven-flight /tmp/raven-wings
cp /tmp/raven-wings/{wings,front}.webp public/raven/flight/
cp /tmp/raven-wings/wings.json src/components/raven/wings.json

# 3. trace the masthead mark (writes mark.svg to check it)
.venv/bin/python scripts/raven/mark.py /tmp/raven-cut /tmp/raven-mark
cp /tmp/raven-mark/mark.json src/components/letterpress/raven-mark.json

# rig helpers: suggest eye positions, and paint each deformer's weight over its pose
.venv/bin/python scripts/raven/eyes.py /tmp/raven-cut
.venv/bin/python scripts/raven/debug_rig.py /tmp/raven-cut src/components/raven/rigs.json /tmp/rig.jpg tree teach
```

## Sizes

Rig coordinates are in rig units: 2 per pixel of the original sheet, so a pose is roughly
350 to 900 units wide. `<pose>.webp` is 1 px per unit and `<pose>@2x.webp` is 2. Pass
`sizes` to `<Raven>` (e.g. `sizes="300px"`) and the browser picks the right one; a raven
stays sharp up to about 550 CSS px wide on a 2x screen. The upscale invents the extra
detail, so for anything larger than that, re-render the pose itself at higher resolution.

## Editing a rig

`src/components/raven/rigs.json` holds one entry per pose, in rig units:

- `head`, `body`, `tail`, `parts[]`: a `pivot` to rotate around, a `toward` point inside the
  part, an optional `cut` point on the line where the part joins the rest, the `band` (soft
  half-width of that join) and an `area` ellipse `[cx, cy, rx, ry, rotDeg]` that stops the
  part from grabbing nearby props.
- `face`: `[x, y, radius]`. Pixels here slide further than the head outline, which is what
  reads as the head turning.
- `chest`: ellipse that swells with each breath.
- `eyes`: white disc, pupil radius, the pupil's resting offset, and the feather colour
  around it (`skin`) used for the eyelid.
- `parts[].motion`: `sway`, `bob`, `tap` or `strain`, for props and limbs with their own loop.

## The flight pieces

`flight.py` cuts the three-quarter pose into body, wing, legs and shadow, each a full-frame
layer, so stacked with no rotation they are the original drawing. The wing outline
(`WING_BACK`, `WING_TIPS`), the leg cut (`LEGS`) and the two hinges (`SHOULDER`, `HIP`) are
at the top of the script. The hinges also appear as `transform-origin` percentages in
`letterpress.css` (`.raven-flyer`), so change both together. `wings.py` reads the shoulder
from the `flight.json` that `flight.py` writes, so after moving a hinge re-run `wings.py` as
well and copy its `wings.json` across, or the drawn wings stay attached at the old shoulder.
The path and the wingbeat live in `src/components/raven/raven-flight.ts`.

The foot shadow drawn into the artwork goes to the shadow layer, not the legs, so it stays
on the ground when the raven hops.

## The flight sheet

The model sheet has no flying pose, so `wings.py` draws the spread wings: each feather is a
paper blade laid over the last, coloured and grained from the raven's own folded wing. It
writes two sheets:

- `wings.webp`: twelve drawings of one wing, hinged at the shoulder. `beat0` to `beat7` are
  one wingbeat, then `glide`, `flare` and `brake` (landing), and `half` (closing). The poses
  are the `KEYS` and `EXTRA` tables: the direction and length of the two wing bones and where
  the feathers trail. The far wing is the same sheet, darkened in CSS and one drawing behind.
- `front.webp`: the raven head-on, wings up then part-way down, for the turn. It is the
  front bust from the model sheet over drawn wings, breast and tail. Keep it narrow: the
  turn happens close to the right edge of the page.

`wings.json` carries the frame sizes, hinge and frame names. `hero-raven.tsx` places the
sheets from it and `raven-flight.ts` picks frames by name, so adding a pose means adding it
to the tables and regenerating. The folded wing cut from the artwork (`wing.webp`) is still
what closes over the body after landing and flicks out in the hops.
