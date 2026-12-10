// The plugin is tested the way it is used: Tailwind's own command line compiles a stylesheet that loads it.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { CATALOG, GROUPS } from "../src/catalog.js";
import { components, keyframes } from "../src/index.js";
import { PAIRS, THEMES, contrast } from "../src/themes.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const cli = join(root, "node_modules", "@tailwindcss", "cli", "dist", "index.mjs");
const plugin = join(root, "src", "index.js").replace(/\\/g, "/");

/** Compiles a page that uses the given classes and returns the CSS. */
function build(classes, options = "") {
  mkdirSync(join(root, ".tmp"), { recursive: true });      // inside the project, so that "tailwindcss" resolves
  const folder = mkdtempSync(join(root, ".tmp", "build-"));
  writeFileSync(join(folder, "page.html"), `<div class="${classes}"></div>`);
  writeFileSync(join(folder, "in.css"), `@import "tailwindcss" source(none);\n@plugin "${plugin}"${options ? ` { ${options} }` : ""};\n@source "./page.html";\n`);
  execFileSync(process.execPath, [cli, "-i", join(folder, "in.css"), "-o", join(folder, "out.css")], { cwd: root, stdio: "pipe" });
  return readFileSync(join(folder, "out.css"), "utf8");
}
const everything = build(CATALOG.map((entry) => entry.cls).join(" "));

test("there are 50 components, each documented once and in a known group", () => {
  assert.equal(CATALOG.length, 50);
  assert.equal(new Set(CATALOG.map((entry) => entry.cls)).size, 50);
  assert.deepEqual(Object.keys(components).map((selector) => selector.slice(1)).sort(), CATALOG.map((entry) => entry.cls).sort());
  for (const entry of CATALOG) {
    assert.ok(GROUPS.includes(entry.group), entry.name);
    assert.ok(entry.about.length > 10 && entry.html.includes(entry.cls), `${entry.name}: the example must use ${entry.cls}`);
  }
});

test("every component compiles to a rule", () => {
  for (const entry of CATALOG) assert.match(everything, new RegExp(`\\.${entry.cls}\\s*\\{`), entry.cls);
});

test("only the components a page uses end up in its CSS", () => {
  const css = build("pxl-btn");
  assert.match(css, /\.pxl-btn\s*\{/);
  for (const other of ["pxl-dialog", "pxl-hearts", "pxl-inventory", "pxl-theme-paper"]) assert.doesNotMatch(css, new RegExp(`\\.${other}\\b`), other);
  assert.ok(css.length < everything.length / 2);
});

test("components take Tailwind's variants", () => {
  const css = build("hover:pxl-btn md:pxl-panel focus:pxl-blink dark:pxl-theme-arcade");
  assert.match(css, /\.hover\\:pxl-btn:hover/);
  assert.match(css, /\.md\\:pxl-panel/);
  assert.match(css, /\.focus\\:pxl-blink:focus/);
  assert.match(css, /\.dark\\:pxl-theme-arcade/);
});

test("colour utilities read the Tailwind palette and take arbitrary values", () => {
  const css = build("pxl-face-sky-600 pxl-ink-[#123456] pxl-accent-rose-400 pxl-fill-emerald-500 pxl-face-good");
  // Tailwind writes the palette's value into the rule (sky-600 is an oklch colour); the bevel is mixed from the same value.
  const sky = css.match(/\.pxl-face-sky-600\s*\{\s*--pxl-face: (oklch\([^)]+\));/);
  assert.ok(sky, "pxl-face-sky-600");
  assert.ok(css.includes(`--pxl-lite: color-mix(in oklab, ${sky[1]}, white 35%)`) && css.includes(`--pxl-shade: color-mix(in oklab, ${sky[1]}, black 30%)`));
  assert.match(css, /\.pxl-ink-\\\[\\#123456\\\]\s*\{\s*--pxl-ink: #123456/);
  assert.match(css, /\.pxl-accent-rose-400\s*\{\s*--pxl-accent: oklch\(/);
  assert.match(css, /\.pxl-fill-emerald-500\s*\{\s*--pxl-fill: oklch\(/);
  const good = css.slice(css.indexOf(".pxl-face-good {"), css.indexOf(".pxl-face-good {") + 600);
  assert.ok(good.includes("--pxl-face: var(--pxl-good);") && good.includes("color: var(--pxl-on-accent);"), "pxl-face-good");
});

test("number utilities: value, maximum, letters and pixel size", () => {
  const css = build("pxl-val-64 pxl-val-[37.5] pxl-max-6 pxl-chars-18 pxl-u-2 pxl-u-[0.3rem]");
  for (const [cls, rule] of [["pxl-val-64", "--pxl-val: 64"], ["pxl-max-6", "--pxl-max: 6"], ["pxl-chars-18", "--pxl-chars: 18"], ["pxl-u-2", "--pxl-u: 2px"]]) {
    assert.match(css, new RegExp(`\\.${cls}\\s*\\{\\s*${rule}`), cls);
  }
  assert.match(css, /--pxl-val: 37\.5/);
  assert.match(css, /--pxl-u: 0\.3rem/);
  assert.doesNotMatch(build("pxl-val-101 pxl-max-0"), /\.pxl-(val-101|max-0)/, "values outside the range are not classes");
});

test("the options of the plugin set the pixel size, the theme and the font", () => {
  const usual = build("pxl-btn");
  assert.match(usual, /--pxl-u: 4px/);
  assert.match(usual, new RegExp(`--pxl-bg: ${THEMES.dusk.bg}`));
  const changed = build("pxl-btn", "unit: 3px; theme: paper; font: monospace");
  assert.match(changed, /--pxl-u: 3px/);
  assert.match(changed, new RegExp(`--pxl-bg: ${THEMES.paper.bg}`));
  assert.match(changed, /--pxl-font: monospace/);
  assert.match(build("pxl-btn", "theme: no-such-theme"), new RegExp(`--pxl-bg: ${THEMES.dusk.bg}`), "an unknown theme falls back to dusk");
});

test("every animation has its keyframes, and all of them stop for reduced motion", () => {
  const used = new Set([...JSON.stringify(components).matchAll(/pxl-[a-z]+(?= [\d.c])/g)].map((match) => match[0]));
  const defined = new Set(Object.keys(keyframes).map((key) => key.replace("@keyframes ", "")));
  assert.deepEqual([...used].sort(), [...defined].sort());
  for (const name of defined) assert.match(everything, new RegExp(`@keyframes ${name}\\b`), name);
  assert.match(everything, /@media \(prefers-reduced-motion: reduce\)\s*\{[^}]*\[class\*="pxl-"\][^}]*animation: none !important/s);
});

test("every size in the components is a multiple of the pixel: no px, rem or pt lengths", () => {
  const text = JSON.stringify(components);
  const lengths = [...text.matchAll(/\b\d*\.?\d+(px|rem|pt)\b/g)].map((match) => match[0]);
  assert.deepEqual(lengths, []);
});

test("the four themes define the same variables", () => {
  const keys = Object.keys(THEMES.dusk).sort();
  assert.equal(Object.keys(THEMES).length, 4);
  for (const [name, colours] of Object.entries(THEMES)) {
    assert.deepEqual(Object.keys(colours).sort(), keys, name);
    for (const colour of Object.values(colours)) assert.match(colour, /^#[0-9a-f]{6}$/, `${name}: ${colour}`);
  }
});

test("in every theme, writing can be read on the surface it is put on (4.5 to 1)", () => {
  for (const [name, colours] of Object.entries(THEMES)) {
    for (const [ink, surface] of PAIRS) {
      const ratio = contrast(colours[ink], colours[surface]);
      assert.ok(ratio >= 4.5, `${name}: ${ink} on ${surface} is ${ratio.toFixed(2)} to 1`);
    }
  }
  assert.equal(contrast("#000000", "#ffffff").toFixed(1), "21.0");
});
