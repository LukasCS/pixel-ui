// Pixel UI: a Tailwind CSS plugin with 50 retro-game components.
//
// Everything is drawn with CSS only (hard box shadows, stepped gradients, masks, steps() animations): no
// images, no JavaScript at run time. Every size is a multiple of one "pixel" (--pxl-u) and every colour comes
// from a theme variable, so a whole interface changes scale or palette by setting one variable.
import plugin from "tailwindcss/plugin";

import { THEMES, THEME_NAMES } from "./themes.js";

/** n game pixels as a CSS length. */
export const u = (n) => (n === 1 ? "var(--pxl-u)" : `calc(var(--pxl-u) * ${n})`);

// The outline of every framed thing: four hard shadows, one per side. The corners stay empty, which is what
// makes a box look "pixel rounded".
const OUTLINE = `0 ${u(-1)} 0 0 var(--pxl-ink), 0 ${u(1)} 0 0 var(--pxl-ink), ${u(-1)} 0 0 0 var(--pxl-ink), ${u(1)} 0 0 0 var(--pxl-ink)`;
const BEVEL = `inset ${u(-1)} ${u(-1)} 0 0 var(--pxl-shade), inset ${u(1)} ${u(1)} 0 0 var(--pxl-lite)`;
const BEVEL_IN = `inset ${u(1)} ${u(1)} 0 0 var(--pxl-shade), inset ${u(-1)} ${u(-1)} 0 0 var(--pxl-lite)`;
const FRAME = `${OUTLINE}, ${BEVEL}`;

const TEXT = { "font-family": "var(--pxl-font)", "font-size": "var(--pxl-fs)", "line-height": "1.5" };
const FOCUS = { "&:focus-visible": { outline: `${u(1)} solid var(--pxl-focus)`, "outline-offset": u(2) } };
const frame = (more = {}) => ({
  position: "relative", margin: u(1), border: "0", "border-radius": "0", background: "var(--pxl-face)", color: "var(--pxl-text)",
  "box-shadow": FRAME, ...TEXT, ...more,
});
const well = (more = {}) => frame({ background: "var(--pxl-well)", "box-shadow": OUTLINE, ...more });
// A fill in one of the theme's signal colours, with the bevel mixed from it.
const filled = (name) => ({
  "--pxl-face": `var(--pxl-${name})`, "--pxl-lite": `color-mix(in oklab, var(--pxl-${name}), white 40%)`,
  "--pxl-shade": `color-mix(in oklab, var(--pxl-${name}), black 30%)`, color: "var(--pxl-on-accent)",
});

const layer = (colour, x, y, w, h) => `linear-gradient(${colour}, ${colour}) ${x} ${y} / ${w} ${h} no-repeat`;
// Arrows built from three stacked rectangles: 3 by 5 pixels pointing right, 5 by 3 pointing down.
const arrowRight = (c) => ({ width: u(3), height: u(5), background: [layer(c, "0", "0", u(1), u(5)), layer(c, u(1), u(1), u(1), u(3)), layer(c, u(2), u(2), u(1), u(1))].join(", ") });
const arrowDown = (c) => ({ width: u(5), height: u(3), background: [layer(c, "0", "0", u(5), u(1)), layer(c, u(1), u(1), u(3), u(1)), layer(c, u(2), u(2), u(1), u(1))].join(", ") });

// Icons are 8 by 8 pixel drawings used as a mask, so they take any colour.
const icon = (path) => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8' shape-rendering='crispEdges'%3E%3Cpath d='${path}'/%3E%3C/svg%3E")`;
const HEART = icon("M1 0h2v1h-2zM5 0h2v1h-2zM0 1h8v3h-8zM1 4h6v1h-6zM2 5h4v1h-4zM3 6h2v1h-2z");
const COIN = icon("M2 0h4v1h-4zM1 1h6v1h-6zM0 2h8v4h-8zM1 6h6v1h-6zM2 7h4v1h-4z");
const mask = (image, rest) => ({ "-webkit-mask": `${image} ${rest}`, mask: `${image} ${rest}` });

// An octagon with stepped corners, for round buttons.
const far = (n) => `calc(100% - ${u(n)})`;
const ROUND = `polygon(${u(2)} 0, ${far(2)} 0, ${far(2)} ${u(1)}, ${far(1)} ${u(1)}, ${far(1)} ${u(2)}, 100% ${u(2)}, 100% ${far(2)}, ${far(1)} ${far(2)}, ${far(1)} ${far(1)}, ${far(2)} ${far(1)}, ${far(2)} 100%, ${u(2)} 100%, ${u(2)} ${far(1)}, ${u(1)} ${far(1)}, ${u(1)} ${far(2)}, 0 ${far(2)}, 0 ${u(2)}, ${u(1)} ${u(2)}, ${u(1)} ${u(1)}, ${u(2)} ${u(1)})`;

const value = "clamp(0, var(--pxl-val, 50), 100)";
const barFill = (colour) => ({
  content: '""', display: "block", height: "100%", width: `calc(${value} * 1%)`, background: colour,
  "box-shadow": `inset 0 ${u(1)} 0 0 rgb(255 255 255 / 0.35), inset 0 ${u(-1)} 0 0 rgb(0 0 0 / 0.25)`, transition: "width 0.4s steps(8)",
});
const field = {
  ...well({ display: "block", padding: `${u(2)} ${u(3)}`, "min-height": u(9), "max-width": "100%" }),
  "&::placeholder": { color: "var(--pxl-dim)", opacity: "1" },
  "&:focus": { "--pxl-ink": "var(--pxl-focus)", outline: "none" },
  "&:disabled": { opacity: "0.5", cursor: "not-allowed" },
};
const tick = { ...well({ appearance: "none", display: "inline-block", "vertical-align": "middle", width: u(6), height: u(6), cursor: "pointer", "flex-shrink": "0" }), ...FOCUS };   // 6 units: 24 px at the usual size, the smallest target that is easy to hit

export const components = {
  // ---- frames ----
  ".pxl-panel": frame({ padding: u(3) }),
  ".pxl-window": {
    ...frame({ padding: "0" }),
    "& > header": {
      display: "flex", "align-items": "center", "justify-content": "space-between", gap: u(2), margin: u(1), padding: `${u(1)} ${u(2)}`,
      background: "var(--pxl-accent)", color: "var(--pxl-on-accent)", "text-transform": "uppercase",
    },
    "& > header > button": { width: u(6), height: u(6), background: "var(--pxl-on-accent)", color: "var(--pxl-accent)", "line-height": "1", cursor: "pointer", ...FOCUS },
    "& > :not(header)": { padding: u(3) },
  },
  ".pxl-dialog": {
    ...frame({ padding: `${u(4)} ${u(4)} ${u(6)}`, "min-height": u(18), "line-height": "1.9" }),
    "&[data-name]": { "margin-top": u(5) },
    "&[data-name]::before": {
      content: "attr(data-name)", position: "absolute", left: u(3), top: u(-4), padding: `0 ${u(2)}`, background: "var(--pxl-accent)",
      color: "var(--pxl-on-accent)", "box-shadow": OUTLINE, "text-transform": "uppercase",
    },
    "&::after": { content: '""', position: "absolute", right: u(3), bottom: u(2), ...arrowDown("currentColor"), animation: "pxl-blink 1s steps(1) infinite" },
  },
  ".pxl-bubble": {
    ...frame({ padding: u(3), "margin-bottom": u(5), "box-shadow": OUTLINE }),
    "&::after": {
      content: '""', position: "absolute", left: u(4), top: `calc(100% + ${u(1)})`, width: u(3), height: u(3),
      background: [layer("var(--pxl-ink)", "0", "0", u(3), u(1)), layer("var(--pxl-ink)", "0", u(1), u(2), u(1)), layer("var(--pxl-ink)", "0", u(2), u(1), u(1))].join(", "),
    },
  },
  ".pxl-card": {
    ...frame({ padding: u(3), "box-shadow": `${FRAME}, ${u(2)} ${u(2)} 0 0 rgb(0 0 0 / 0.35)`, transition: "transform 0.1s steps(2), box-shadow 0.1s steps(2)" }),
    "&:hover": { transform: `translate(${u(-1)}, ${u(-1)})`, "box-shadow": `${FRAME}, ${u(3)} ${u(3)} 0 0 rgb(0 0 0 / 0.35)` },
  },
  ".pxl-divider": { height: u(1), border: "0", margin: `${u(3)} 0`, background: `repeating-linear-gradient(90deg, var(--pxl-dim) 0 ${u(2)}, transparent ${u(2)} ${u(4)})` },
  ".pxl-screen": {
    position: "relative", margin: u(1), padding: u(4), overflow: "hidden", background: "var(--pxl-bg)", color: "var(--pxl-text)",
    "box-shadow": `${OUTLINE}, inset 0 0 0 ${u(1)} var(--pxl-shade)`, ...TEXT,
    "&::after": {
      content: '""', position: "absolute", inset: "0", "pointer-events": "none",
      background: `repeating-linear-gradient(0deg, rgb(0 0 0 / 0.16) 0 ${u(1)}, transparent ${u(1)} ${u(2)}), radial-gradient(ellipse at center, transparent 60%, rgb(0 0 0 / 0.3))`,
    },
  },
  ".pxl-modal": { position: "fixed", inset: "0", "z-index": "50", display: "grid", "place-items": "center", padding: u(4), background: "rgb(0 0 0 / 0.65)" },
  ".pxl-tooltip": {
    position: "relative",
    "&::after": {
      content: "attr(data-tip)", position: "absolute", left: "50%", bottom: `calc(100% + ${u(3)})`, transform: "translateX(-50%)", "z-index": "20",
      padding: `${u(1)} ${u(2)}`, "white-space": "nowrap", background: "var(--pxl-text)", color: "var(--pxl-bg)", "--pxl-ink": "var(--pxl-text)",
      "box-shadow": OUTLINE, ...TEXT, "text-transform": "none", opacity: "0", "pointer-events": "none",
    },
    "&:hover::after, &:focus-visible::after, &:focus-within::after": { opacity: "1" },
  },
  ".pxl-toast": {
    ...frame({ padding: `${u(3)} ${u(4)} ${u(3)} ${u(6)}`, animation: "pxl-toast 0.4s steps(4) both" }),
    "&::before": { content: '""', position: "absolute", left: u(1), top: u(1), bottom: u(1), width: u(2), background: "var(--pxl-accent)" },
  },

  // ---- controls ----
  ".pxl-btn": {
    ...frame({
      display: "inline-flex", "align-items": "center", "justify-content": "center", gap: u(2), padding: `${u(2)} ${u(4)}`, "min-height": u(9),
      cursor: "pointer", "user-select": "none", "text-decoration": "none", "text-transform": "uppercase",
    }),
    "&:hover": { filter: "brightness(1.12)" },
    "&:active": { transform: `translateY(${u(1)})`, "box-shadow": `${OUTLINE}, ${BEVEL_IN}` },
    "&:disabled, &[aria-disabled='true']": { opacity: "0.5", cursor: "not-allowed", filter: "none", transform: "none" },
    ...FOCUS,
  },
  ".pxl-btn-round": {
    // The ring is drawn inside the button with gradients: four sides and the four corner pixels. The fill is
    // the real background colour, so tools that measure contrast see what the eye sees.
    display: "inline-grid", "place-items": "center", width: u(12), height: u(12), border: "0", "background-color": "var(--pxl-accent)",
    "background-image": [
      layer("var(--pxl-ink)", "0", "0", "100%", u(1)), layer("var(--pxl-ink)", "0", "100%", "100%", u(1)), layer("var(--pxl-ink)", "0", "0", u(1), "100%"), layer("var(--pxl-ink)", "100%", "0", u(1), "100%"),
      ...["left", "right"].flatMap((x) => ["top", "bottom"].map((y) => layer("var(--pxl-ink)", `${x} ${u(1)}`, `${y} ${u(1)}`, u(1), u(1)))),
    ].join(", "),
    color: "var(--pxl-on-accent)", "clip-path": ROUND, "box-shadow": `inset ${u(-2)} ${u(-3)} 0 0 rgb(0 0 0 / 0.22)`, cursor: "pointer", "user-select": "none", ...TEXT,
    "&:active": { "box-shadow": `inset ${u(2)} ${u(3)} 0 0 rgb(0 0 0 / 0.22)` },
    // An outline would be cut off by the clip path, so the focus ring is drawn inside: two units wide.
    "&:focus-visible": { "--pxl-ink": "var(--pxl-focus)", outline: "none", "box-shadow": `inset 0 0 0 ${u(2)} var(--pxl-focus)` },
  },
  ".pxl-dpad": {
    display: "inline-grid", "grid-template-columns": `repeat(3, ${u(8)})`, "grid-template-rows": `repeat(3, ${u(8)})`, margin: u(1),
    background: `${layer("var(--pxl-ink)", u(8), u(8), u(8), u(8))}`,
    "& > button": { ...frame({ margin: "0", display: "grid", "place-items": "center", cursor: "pointer" }), ...FOCUS, "&:active": { "box-shadow": `${OUTLINE}, ${BEVEL_IN}` } },
    "& > button::before": { content: '""', ...arrowRight("currentColor") },
    "& > button:nth-child(1)": { "grid-area": "1 / 2", "&::before": { rotate: "-90deg" } },
    "& > button:nth-child(2)": { "grid-area": "2 / 1", "&::before": { rotate: "180deg" } },
    "& > button:nth-child(3)": { "grid-area": "2 / 3" },
    "& > button:nth-child(4)": { "grid-area": "3 / 2", "&::before": { rotate: "90deg" } },
  },
  ".pxl-input": field,
  ".pxl-textarea": { ...field, "min-height": u(20), resize: "vertical", "line-height": "1.8" },
  ".pxl-select": {
    ...field, appearance: "none", "padding-right": u(10), cursor: "pointer",
    "background-image": [layer("var(--pxl-text)", `right ${u(3)}`, `top calc(50% - ${u(1)})`, u(5), u(1)), layer("var(--pxl-text)", `right ${u(4)}`, "top 50%", u(3), u(1)),
      layer("var(--pxl-text)", `right ${u(5)}`, `top calc(50% + ${u(1)})`, u(1), u(1))].join(", "),
  },
  ".pxl-checkbox": {
    ...tick, "box-shadow": `0 0 0 ${u(1)} var(--pxl-ink)`,
    "&:checked": { background: `${layer("var(--pxl-accent)", "center", "center", u(4), u(4))}, var(--pxl-well)` },
  },
  ".pxl-radio": { ...tick, "&:checked": { background: `${layer("var(--pxl-accent)", "center", "center", u(2), u(2))}, var(--pxl-well)` } },
  ".pxl-toggle": {
    ...tick, width: u(12), background: `${layer("var(--pxl-dim)", "0", "0", u(6), "100%")}, var(--pxl-well)`, transition: "background-position 0.1s steps(2)",
    "&:checked": { background: `${layer("var(--pxl-on-accent)", "100%", "0", u(6), "100%")}, var(--pxl-accent)` },
  },
  ".pxl-slider": {
    appearance: "none", height: u(6), margin: u(1), background: `${layer("var(--pxl-ink)", "0", "center", "100%", u(2))}`, cursor: "pointer", ...FOCUS,
    "&::-webkit-slider-thumb": { appearance: "none", width: u(4), height: u(6), background: "var(--pxl-accent)", "box-shadow": `0 0 0 ${u(1)} var(--pxl-ink)`, "border-radius": "0" },
    "&::-moz-range-thumb": { width: u(4), height: u(6), border: "0", background: "var(--pxl-accent)", "box-shadow": `0 0 0 ${u(1)} var(--pxl-ink)`, "border-radius": "0" },
  },
  ".pxl-tabs": {
    display: "flex", "flex-wrap": "wrap", gap: u(2), padding: `0 ${u(1)}`, ...TEXT,
    "& > *": { ...frame({ padding: `${u(2)} ${u(3)}`, cursor: "pointer", "text-transform": "uppercase" }), ...FOCUS },
    "& > [aria-selected='true']": { ...filled("accent"), transform: `translateY(${u(1)})` },
  },
  ".pxl-menu": {
    ...frame({ display: "flex", "flex-direction": "column", gap: u(2), padding: u(3), "list-style": "none" }),
    "& > *": { position: "relative", display: "flex", "align-items": "center", "min-height": u(6), "padding-left": u(6), color: "inherit", "text-decoration": "none", "text-align": "left", cursor: "pointer", ...FOCUS },
    "& > :is(:hover, :focus-visible, [aria-current], [aria-selected='true'])": { color: "var(--pxl-accent)" },
    "& > :is(:hover, :focus-visible, [aria-current], [aria-selected='true'])::before": {
      content: '""', position: "absolute", left: u(1), top: `calc(50% - ${u(2.5)})`, ...arrowRight("currentColor"), animation: "pxl-blink 0.8s steps(1) infinite",
    },
  },
  ".pxl-pagination": {
    display: "inline-flex", "flex-wrap": "wrap", gap: u(2), padding: "0", "list-style": "none", ...TEXT,
    "& > *": { ...frame({ display: "grid", "place-items": "center", "min-width": u(8), height: u(8), padding: `0 ${u(2)}`, cursor: "pointer", "text-decoration": "none" }), ...FOCUS },
    "& > [aria-current]": filled("accent"),
  },
  ".pxl-key": frame({ display: "inline-block", padding: `${u(1)} ${u(2)}`, "margin-bottom": u(3), "box-shadow": `${FRAME}, 0 ${u(2)} 0 0 var(--pxl-ink), ${u(-1)} ${u(1)} 0 0 var(--pxl-ink), ${u(1)} ${u(1)} 0 0 var(--pxl-ink)`, "text-transform": "uppercase" }),
  ".pxl-link": {
    display: "inline-block", "padding-block": u(1), color: "var(--pxl-accent)", "text-decoration": "none", "box-shadow": `0 ${u(1)} 0 0 currentColor`, cursor: "pointer", ...TEXT,
    "&:hover": { background: "var(--pxl-accent)", color: "var(--pxl-on-accent)", "box-shadow": `0 ${u(1)} 0 0 var(--pxl-accent)` }, ...FOCUS,
  },

  // ---- the heads-up display ----
  ".pxl-bar": { ...well({ display: "block", height: u(4), "min-width": u(16) }), "&::before": barFill("var(--pxl-fill, var(--pxl-accent))") },
  ".pxl-hp": { ...well({ display: "block", height: u(4), "min-width": u(16) }), "&::before": barFill(`hsl(calc(${value} * 1.2) 80% 42%)`) },   // red at 0, green at 100
  ".pxl-segments": {
    ...well({ display: "block", height: u(4), "min-width": u(16) }),
    "&::before": { ...barFill("var(--pxl-fill, var(--pxl-good))"), width: "calc(clamp(0, var(--pxl-val, 3), var(--pxl-max, 5)) / var(--pxl-max, 5) * 100%)" },
    "&::after": {
      content: '""', position: "absolute", inset: "0",
      background: `repeating-linear-gradient(90deg, transparent 0 calc(100% / var(--pxl-max, 5) - ${u(1)}), var(--pxl-ink) 0 calc(100% / var(--pxl-max, 5)))`,
    },
  },
  ".pxl-hearts": {
    "--pxl-s": u(6), position: "relative", display: "inline-block", "vertical-align": "middle", width: "calc(var(--pxl-s) * var(--pxl-max, 5))", height: "var(--pxl-s)",
    "&::before, &::after": { content: '""', position: "absolute", left: "0", top: "0", height: "100%", ...mask(HEART, "0 0 / var(--pxl-s) var(--pxl-s) repeat-x") },
    "&::before": { width: "100%", background: "color-mix(in srgb, var(--pxl-text) 28%, transparent)" },
    "&::after": { width: "calc(var(--pxl-s) * clamp(0, var(--pxl-val, 3), var(--pxl-max, 5)))", background: "var(--pxl-bad)" },
  },
  ".pxl-coins": {
    display: "inline-flex", "align-items": "center", gap: u(2), color: "var(--pxl-warn)", ...TEXT,
    "&::before": { content: '""', width: u(4), height: u(4), background: "currentColor", ...mask(COIN, "center / contain no-repeat"), animation: "pxl-coin 0.8s steps(1) infinite" },
  },
  ".pxl-slot": {
    ...well({ display: "inline-grid", "place-items": "center", width: u(12), height: u(12), padding: "0", "box-shadow": `${OUTLINE}, ${BEVEL_IN}`, cursor: "pointer" }),
    "& > img, & > svg": { width: u(8), height: u(8), "image-rendering": "pixelated" },
    "&[data-count]::after": { content: "attr(data-count)", position: "absolute", right: u(1), bottom: "0", "font-size": "calc(var(--pxl-fs) * 0.85)", "line-height": "1.4" },
    "&[aria-selected='true']": { outline: `${u(1)} solid var(--pxl-accent)`, "outline-offset": u(1), animation: "pxl-select 0.8s steps(1) infinite" },
    "&:focus-visible": { outline: `${u(1)} solid var(--pxl-focus)`, "outline-offset": u(2), animation: "none" },
  },
  ".pxl-inventory": frame({ display: "inline-grid", "grid-template-columns": "repeat(var(--pxl-cols, 4), max-content)", gap: u(1), padding: u(2) }),
  ".pxl-cooldown": {
    position: "relative",
    "&::before": { content: '""', position: "absolute", inset: "0", "z-index": "1", "pointer-events": "none", background: `conic-gradient(transparent calc((100 - ${value}) * 1%), rgb(0 0 0 / 0.7) 0)` },
  },
  ".pxl-boss": {
    ...well({ display: "block", height: u(5), "margin-top": u(9) }),
    "&::before": { content: "attr(data-name)", position: "absolute", left: "0", right: "0", bottom: `calc(100% + ${u(2)})`, "text-align": "center", "text-transform": "uppercase", "letter-spacing": u(1) },
    "&::after": barFill("var(--pxl-fill, var(--pxl-bad))"),
  },
  ".pxl-level": { ...frame({ display: "inline-flex", "align-items": "baseline", gap: u(1), padding: `${u(1)} ${u(2)}` }), ...filled("accent"), "&::before": { content: '"LV"', "font-size": "calc(var(--pxl-fs) * 0.85)" } },
  ".pxl-stat": {
    display: "flex", "align-items": "baseline", gap: u(2), color: "var(--pxl-text)", ...TEXT,
    "& > :first-child": { display: "flex", flex: "1", "align-items": "baseline", gap: u(2), "text-transform": "uppercase" },
    "& > :first-child::after": { content: '""', flex: "1", height: u(1), background: `repeating-linear-gradient(90deg, var(--pxl-dim) 0 ${u(1)}, transparent ${u(1)} ${u(3)})` },
  },
  ".pxl-score": {
    "border-collapse": "collapse", color: "var(--pxl-text)", ...TEXT,
    "& th": { padding: `${u(1)} ${u(3)}`, color: "var(--pxl-accent)", "text-align": "left", "text-transform": "uppercase", "box-shadow": `0 ${u(1)} 0 0 var(--pxl-accent)` },
    "& td": { padding: `${u(2)} ${u(3)}` },
    "& :is(td, th):last-child": { "text-align": "right" },
    "& tbody tr:first-child": { color: "var(--pxl-warn)" },
  },
  ".pxl-minimap": {
    ...well({ display: "block", width: u(24), height: u(24), overflow: "hidden", color: "var(--pxl-accent)" }),
    "background-image": `linear-gradient(var(--pxl-shade) ${u(1)}, transparent ${u(1)}), linear-gradient(90deg, var(--pxl-shade) ${u(1)}, transparent ${u(1)})`, "background-size": `${u(4)} ${u(4)}`,
    "& > *": { position: "absolute", left: "calc(var(--pxl-x, 50) * 1%)", top: "calc(var(--pxl-y, 50) * 1%)", width: u(2), height: u(2), background: "currentColor" },
    "& > [data-me]": { animation: "pxl-blink 0.8s steps(1) infinite" },
  },
  ".pxl-timer": well({ display: "inline-block", padding: `${u(1)} ${u(3)}`, color: "var(--pxl-accent)", "font-size": "calc(var(--pxl-fs) * 1.5)", "letter-spacing": u(1), "font-variant-numeric": "tabular-nums" }),
  ".pxl-combo": { display: "inline-block", color: "var(--pxl-accent)", ...TEXT, "font-size": "calc(var(--pxl-fs) * 2)", "text-shadow": `${u(1)} ${u(1)} 0 var(--pxl-ink)`, animation: "pxl-combo 0.3s steps(3)" },
  ".pxl-damage": {
    display: "inline-block", color: "var(--pxl-bad)", ...TEXT, "font-size": "calc(var(--pxl-fs) * 1.5)", animation: "pxl-damage 0.9s steps(9) both",
    "&[data-crit]": { color: "var(--pxl-warn)", "font-size": "calc(var(--pxl-fs) * 2.2)" },
  },
  ".pxl-quest": {
    position: "relative", "padding-left": u(7), color: "var(--pxl-text)", ...TEXT,
    "&::before": { content: '""', position: "absolute", left: u(1), top: `calc(0.75em - ${u(1.5)})`, width: u(3), height: u(3), "box-shadow": `0 0 0 ${u(1)} var(--pxl-text)` },
    "&[data-done]": { color: "var(--pxl-dim)", "text-decoration": "line-through" },
    "&[data-done]::before": { background: "var(--pxl-good)", "box-shadow": `0 0 0 ${u(1)} var(--pxl-good)` },
  },
  ".pxl-avatar": {
    ...frame({ display: "inline-block", width: u(16), height: u(16), padding: u(1), "box-shadow": OUTLINE }),
    "& > img, & > svg": { display: "block", width: "100%", height: "100%", "object-fit": "cover", "image-rendering": "pixelated" },
  },
  ".pxl-badge": {
    display: "inline-block", margin: u(1), padding: `0 ${u(2)}`, background: "var(--pxl-accent)", color: "var(--pxl-on-accent)", "--pxl-ink": "var(--pxl-accent)",
    "box-shadow": OUTLINE, ...TEXT, "font-size": "calc(var(--pxl-fs) * 0.85)", "text-transform": "uppercase",
  },

  // ---- text and effects ----
  ".pxl-title": {
    color: "var(--pxl-accent)", "font-family": "var(--pxl-font)", "font-size": "calc(var(--pxl-fs) * 2.5)", "line-height": "1.4", "text-transform": "uppercase",
    "text-shadow": `${u(1)} ${u(1)} 0 var(--pxl-ink), ${u(2)} ${u(2)} 0 var(--pxl-shade)`,
  },
  ".pxl-blink": { animation: "pxl-blink 1s steps(1) infinite" },
  ".pxl-type": {
    display: "inline-block", "box-sizing": "content-box", overflow: "hidden", "white-space": "nowrap", "vertical-align": "bottom", width: "calc(var(--pxl-chars, 20) * 1em)", "max-width": "100%",
    "border-right": `${u(1)} solid currentColor`, ...TEXT, "letter-spacing": "0",
    animation: "pxl-type calc(var(--pxl-chars, 20) * 70ms) steps(var(--pxl-chars, 20)) both, pxl-caret 1s steps(1) infinite",
  },
  ".pxl-marquee": {
    overflow: "hidden", "white-space": "nowrap", ...TEXT,
    "& > *": { display: "inline-block", "padding-left": "100%", animation: "pxl-marquee 12s steps(150) infinite" },
  },
  ".pxl-loading": { display: "inline-block", width: u(2), height: u(2), "margin-right": u(8), color: "var(--pxl-accent)", background: "currentColor", animation: "pxl-loading 0.9s steps(1) infinite" },
  ".pxl-spinner": { display: "inline-block", width: u(2), height: u(2), margin: u(4), color: "var(--pxl-accent)", animation: "pxl-spin 0.8s steps(1) infinite" },
};

const DOTS = [[0, -3], [2, -2], [3, 0], [2, 2], [0, 3], [-2, 2], [-3, 0], [-2, -2]];
const spin = Object.fromEntries(DOTS.map((_, step) => [`${step * 12.5}%`, {
  "box-shadow": DOTS.map(([x, y], dot) => `${u(x)} ${u(y)} 0 0 color-mix(in srgb, currentColor ${[100, 10, 15, 22, 32, 45, 62, 80][(step - dot + 8) % 8]}%, transparent)`).join(", "),
}]));

export const keyframes = {
  "@keyframes pxl-blink": { "50%": { opacity: "0" } },
  "@keyframes pxl-caret": { "50%": { "border-right-color": "transparent" } },
  "@keyframes pxl-type": { from: { width: "0" } },
  "@keyframes pxl-marquee": { to: { transform: "translateX(-100%)" } },
  "@keyframes pxl-toast": { from: { transform: `translateX(${u(8)})`, opacity: "0" } },
  "@keyframes pxl-coin": { "25%": { transform: "scaleX(0.6)" }, "50%": { transform: "scaleX(0.15)" }, "75%": { transform: "scaleX(0.6)" } },
  "@keyframes pxl-select": { "50%": { "outline-offset": u(2) } },
  "@keyframes pxl-combo": { from: { transform: "scale(1.8)" } },
  "@keyframes pxl-damage": { "0%": { transform: "translateY(0)", opacity: "1" }, "70%": { opacity: "1" }, "100%": { transform: `translateY(${u(-8)})`, opacity: "0" } },
  "@keyframes pxl-loading": {
    "0%": { "box-shadow": `${u(4)} 0 0 0 transparent, ${u(8)} 0 0 0 transparent` },
    "33%": { "box-shadow": `${u(4)} 0 0 0 currentColor, ${u(8)} 0 0 0 transparent` },
    "66%": { "box-shadow": `${u(4)} 0 0 0 currentColor, ${u(8)} 0 0 0 currentColor` },
  },
  "@keyframes pxl-spin": spin,
};

const numbers = (from, to) => Object.fromEntries(Array.from({ length: to - from + 1 }, (_, i) => [String(from + i), String(from + i)]));
const themeRule = (name) => Object.fromEntries(Object.entries(THEMES[name]).map(([key, colour]) => [`--pxl-${key}`, colour]));

export default plugin.withOptions((options = {}) => ({ addBase, addComponents, addUtilities, matchUtilities, theme }) => {
  const start = THEME_NAMES.includes(options.theme) ? options.theme : "dusk";
  addBase({
    ":root": {
      "--pxl-u": options.unit || "4px",
      "--pxl-font": options.font || '"Press Start 2P", ui-monospace, "Cascadia Mono", Menlo, monospace',
      "--pxl-fs": "calc(var(--pxl-u) * 3)",
      ...themeRule(start),
    },
    ...keyframes,
    // Nothing blinks, slides or types itself for somebody who asked the system for less motion.
    "@media (prefers-reduced-motion: reduce)": { '[class*="pxl-"], [class*="pxl-"]::before, [class*="pxl-"]::after, [class*="pxl-"] > *': { animation: "none !important", transition: "none !important" } },
  });
  addComponents(components);

  addUtilities(Object.fromEntries(THEME_NAMES.map((name) => [`.pxl-theme-${name}`, { ...themeRule(name), color: "var(--pxl-text)", "background-color": "var(--pxl-bg)" }])));
  addUtilities({
    ".pxl-font": TEXT,
    ".pxl-crisp": { "image-rendering": "pixelated" },
    ...Object.fromEntries(["accent", "good", "warn", "bad"].map((name) => [`.pxl-face-${name}`, filled(name)])),
  });
  const colours = { values: theme("colors"), type: "color" };
  matchUtilities({ "pxl-face": (c) => ({ "--pxl-face": c, "--pxl-lite": `color-mix(in oklab, ${c}, white 35%)`, "--pxl-shade": `color-mix(in oklab, ${c}, black 30%)` }) }, colours);
  matchUtilities({ "pxl-ink": (c) => ({ "--pxl-ink": c }) }, colours);
  matchUtilities({ "pxl-accent": (c) => ({ "--pxl-accent": c }) }, colours);
  matchUtilities({ "pxl-fill": (c) => ({ "--pxl-fill": c }) }, colours);
  matchUtilities({ "pxl-u": (size) => ({ "--pxl-u": size }) }, { values: { 1: "1px", 2: "2px", 3: "3px", 4: "4px", 5: "5px", 6: "6px", 8: "8px" } });
  matchUtilities({ "pxl-val": (n) => ({ "--pxl-val": n }) }, { values: numbers(0, 100) });
  matchUtilities({ "pxl-max": (n) => ({ "--pxl-max": n }) }, { values: numbers(1, 20) });
  matchUtilities({ "pxl-chars": (n) => ({ "--pxl-chars": n }) }, { values: numbers(1, 80) });
});
