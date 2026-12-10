# Pixel UI

A Tailwind CSS plugin with 50 retro-game components: health bars, dialog boxes, inventories, a direction pad,
damage numbers. Pure CSS. No images, no JavaScript at run time.

**Live, with every component and its code: https://lukascs.github.io/pixel-ui/**

![The demo page in the dusk theme](docs/dusk.png)

| paper | arcade | pocket |
|---|---|---|
| ![paper](docs/paper.png) | ![arcade](docs/arcade.png) | ![pocket](docs/pocket.png) |

The four pictures are the same page. Only one class on `<html>` differs.

## Use it

```
npm install -D github:LukasCS/pixel-ui
```

```css
@import "tailwindcss";
@plugin "tailwind-pixel-ui";
```

```html
<button class="pxl-btn pxl-face-accent">Continue</button>
<div class="pxl-hp pxl-val-45 w-56" role="progressbar" aria-label="Health" aria-valuenow="45" aria-valuemin="0" aria-valuemax="100"></div>
<span class="pxl-hearts pxl-max-5" style="--pxl-val: 3.5" role="img" aria-label="Lives: 3 and a half of 5"></span>
<p class="pxl-dialog" data-name="Marta">The cellar? Nobody goes down there.</p>
```

Options: `@plugin "tailwind-pixel-ui" { unit: 3px; theme: paper; font: monospace; }`

The pixel font in the pictures is Press Start 2P (SIL Open Font License). The plugin does not ship a font:
load one yourself, or the components use the system's monospace font.

## How it is built

- **One pixel.** Every length in every component is a multiple of `--pxl-u` (4px by default). `pxl-u-2` on any
  element makes everything inside it half the size; the slider on the demo page does that to the whole page.
  A test reads the component definitions and fails on any `px`, `rem` or `pt` length.
- **Frames are four hard shadows**, one per side, so the corners stay empty: that is the "pixel rounded" look.
  Arrows are three stacked rectangles made with gradients. Hearts and coins are 8 by 8 drawings used as a
  mask, so they take any colour. Animations use `steps()`: nothing fades, things jump.
- **Themes are variables.** `pxl-theme-dusk`, `-pocket`, `-arcade`, `-paper` set fourteen colours. Any
  Tailwind colour works on top: `pxl-face-sky-600` (the bevel is mixed from it), `pxl-ink-…`, `pxl-accent-…`,
  `pxl-fill-…`, and arbitrary values such as `pxl-ink-[#123456]`.
- **Values are variables too.** `pxl-val-64` for a fixed value, `style="--pxl-val: 64"` for a live one. The
  health bar goes from green to red by itself: its colour is computed from the value in CSS.
- **They are ordinary Tailwind classes.** `hover:pxl-btn`, `md:pxl-panel` and `dark:pxl-theme-arcade` work, and
  a page's CSS holds only the components it uses.
- **One list.** `src/catalog.js` holds name, class, description and example of all 50. The demo page is
  generated from it and the tests read it, so the documentation cannot differ from the plugin.

## Accessibility

- In every theme, each pair of writing and surface that the components use has a contrast of at least
  4.5 to 1. A test computes it for all pairs of all four themes.
- Every control shows keyboard focus with a ring one pixel unit wide. Check boxes, radios and switches are
  24 px at the default size.
- With `prefers-reduced-motion: reduce` nothing blinks, slides or types itself.
- The demo page was run through [A11y Sheriff](https://github.com/LukasCS/a11y-sheriff) in all four themes:
  0 offenders. The first run found 13: links, menu entries and check boxes under 24 px, and a badge with
  white writing on a light colour. Those were faults of the components and were repaired here. The run also
  showed a fault in the sheriff, which did not understand `oklch()` backgrounds; that was repaired there.

## How it was checked

- `npm test`: 11 tests. Tailwind's own command line compiles stylesheets that load the plugin; the tests read
  the CSS that comes out (all 50 rules, variants, colour and number utilities, options, keyframes, reduced
  motion, tree shaking, theme contrast).
- `python tools/see_it_run.py`: 24 checks in a headless Chrome on the built page. All 50 components have a
  size; bars are exactly as wide as their value; 3.5 hearts are 84 px of 120; themes change the computed
  colours; pixel size 6 makes a button one and a half times as high; tab, toggle, tooltip, copy and the
  "Strike" button react; nothing sticks out at 390 px width; reduced motion stops every animation.
- Both run on every push, before the page is published.

```
npm install
npm test
npm run build                    builds site/
python tools/see_it_run.py       needs: pip install playwright
```

## License

MIT. The demo page bundles Press Start 2P by CodeMan38 under the SIL Open Font License (site/fonts/OFL.txt).
