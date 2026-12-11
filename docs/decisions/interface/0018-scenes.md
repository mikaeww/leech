# 0018: Scenes: woods along the sidebar, and their picture on a new tab

**Status:** accepted
**Date:** 2026-12-11

## Context
The owner wants a real forest theme for Leech: the sidebar standing in trees, a camping mood. ADR 0008 lets the
owner colour every surface, but colour alone gives a green window, not woods. A picture in the chrome is
decoration, which ADR 0002 rules out for what Leech ships; it has to stay the owner's choice, keep every text
readable and never take a click.

## Options
- A preset with forest colours only: already there ("Forest"), and not what was asked for.
- A picture file behind the sidebar: one size, its colours fixed, so it fights any window the owner paints.
- Pines, a tent and a fire drawn from code as inline SVG, the trees as shade laid over the window so they follow
  its colours, switched as part of the paint setting.

## Decision
The third. `paint.scene` names a scene in `ui/paint/scenes` or is nothing. Each scene draws itself from a fixed
seed out of the shared pieces in `scenes/draw.js`: a layer behind the sidebar's contents (no pointer events),
and the same place as a greyscale image that `look/backdrop.js` dithers on a new tab instead of the NASA photos.
Two scenes exist: Camp (pines, a tent and a campfire under stars) and Cabin (misty slopes of firs and a wooden
house with lit windows, after the owner's rainy-forest wallpaper, its preset colours measured from that photo). Trees are black at three strengths
(`--tree-far`, `--tree-mid`, `--tree-near`), weaker under dark text; the fire, its glow and the fireflies have
their own tokens, the same in both looks. Stars, moon and fireflies show only on a dark window. The fire
flickers in steps, so the sidebar repaints a few times a second, not every frame; with reduced motion nothing
moves. The Camp preset sets a night-sky-to-forest gradient, an ember accent and moonlight-to-firelight dots.

## Consequences
- Settings › Colours › Window has a Scene choice (None, Camp, Cabin); a scene works on any window, grey included.
- The cabin's fog and its house have their own tokens (`--mist`, `--wood`, `--roof`, `--balcony`, `--lamp`,
  `--smoke`); its chimney smoke moves in steps like the fire.
- The sidebar's text sits over the trees: they only ever darken a dark window and barely touch a light one, and
  the preset check (paint-presets) holds the Camp and Cabin presets to 4.5:1 like every other.
- A further scene is one more module in `ui/paint/scenes` and one entry in its index.
