// Builds the demo site into site/: the page is written from src/catalog.js, then Tailwind compiles the CSS
// with the plugin, reading the page for the classes it uses.
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { CATALOG, GROUPS } from "../src/catalog.js";
import { THEME_NAMES } from "../src/themes.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const site = join(root, "site");
const escape = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const shown = (html) => escape(html.replace(/<svg[^>]*>.*?<\/svg>/g, "<!-- your icon -->").replace(/></g, ">\n<"));
const id = (name) => name.toLowerCase().replace(/[^a-z]+/g, "-");
const find = (cls) => CATALOG.find((entry) => entry.cls === cls).html;

const card = (entry, number) => `
      <article class="pxl-panel flex min-w-0 flex-col gap-3" id="${id(entry.name)}" data-component="${entry.cls}">
        <h3 class="pxl-font flex items-baseline justify-between gap-2"><span>${entry.name}</span><span class="text-(--pxl-dim)">${String(number).padStart(2, "0")}</span></h3>
        <p class="font-mono text-sm">${escape(entry.about)}</p>
        <div class="flex min-h-28 flex-1 items-center justify-center bg-(--pxl-bg) p-4" data-example>${entry.html}</div>
        <pre class="bg-(--pxl-well) p-2 text-xs break-all whitespace-pre-wrap text-(--pxl-dim)"><code>${shown(entry.html)}</code></pre>
        <button type="button" class="pxl-btn self-end" data-copy>Copy</button>
      </article>`;

const page = `<!DOCTYPE html>
<html lang="en" class="pxl-theme-dusk">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Pixel UI: 50 retro-game components for Tailwind CSS</title>
<meta name="description" content="A Tailwind CSS plugin with 50 retro-game components drawn in pure CSS: health bars, dialog boxes, inventories, four themes, one pixel size.">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8' shape-rendering='crispEdges'%3E%3Cpath fill='%23ff5d6c' d='M1 0h2v1h-2zM5 0h2v1h-2zM0 1h8v3h-8zM1 4h6v1h-6zM2 5h4v1h-4zM3 6h2v1h-2z'/%3E%3C/svg%3E">
<link rel="stylesheet" href="pixel.css">
</head>
<body class="min-h-screen font-mono">
<main class="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-8">
  <header class="flex flex-col gap-5">
    <h1 class="pxl-title">Pixel UI</h1>
    <p class="max-w-3xl">A Tailwind CSS plugin with ${CATALOG.length} retro-game components. Pure CSS: no images, no JavaScript at run time.
      Every size is a multiple of one pixel and every colour comes from the theme, so the two switches below change the whole page.</p>
    <div class="flex flex-wrap items-center gap-x-8 gap-y-4">
      <div class="pxl-tabs" role="tablist" aria-label="Theme">
        ${THEME_NAMES.map((name) => `<button type="button" role="tab" aria-selected="${name === "dusk"}" data-theme="pxl-theme-${name}">${name}</button>`).join("\n        ")}
      </div>
      <label class="pxl-font flex items-center gap-3">Pixel <input type="range" id="unit" class="pxl-slider w-32" min="2" max="6" step="1" value="4"> <output id="unit-now" for="unit">4px</output></label>
      <a class="pxl-link" href="https://github.com/LukasCS/pixel-ui">Source on GitHub</a>
    </div>
  </header>

  <section aria-labelledby="scene-title" class="flex flex-col gap-4">
    <h2 id="scene-title" class="pxl-font text-(--pxl-accent)">All together</h2>
    <div class="pxl-screen flex flex-col gap-6" id="scene">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center gap-4"><span class="pxl-avatar">${find("pxl-avatar").match(/<svg.*<\/svg>/)[0]}</span>
          <div class="flex flex-col gap-2"><span class="flex items-center gap-3">Ana <span class="pxl-level">12</span></span>
            <span class="pxl-hearts pxl-max-5" style="--pxl-val: 3.5" role="img" aria-label="Lives: 3 and a half of 5"></span>
            <div class="pxl-bar pxl-val-64 w-40" role="progressbar" aria-label="Experience" aria-valuenow="64" aria-valuemin="0" aria-valuemax="100"></div></div></div>
        <div class="flex items-center gap-6"><span class="pxl-coins">x 128</span><time class="pxl-timer" datetime="PT1M27S">01:27</time></div>
      </div>
      <div class="pxl-boss mx-auto w-full max-w-xl" id="boss" style="--pxl-val: 62" data-name="The Cellarer" role="progressbar" aria-label="Health of The Cellarer" aria-valuenow="62" aria-valuemin="0" aria-valuemax="100"></div>
      <div class="flex flex-wrap items-end justify-between gap-4">
        <p class="pxl-dialog min-w-0 flex-1 basis-72" data-name="Ana" id="says">It wears an innkeeper's apron. Two hundred years old.</p>
        <div class="flex flex-col items-end gap-2">
          ${find("pxl-inventory").replace('--pxl-cols: 4', '--pxl-cols: 4').replace(/(<button type="button" class="pxl-slot" aria-label="Sword")/, '$1 aria-selected="true"')}
          <button type="button" class="pxl-btn pxl-face-bad" id="strike">Strike</button>
        </div>
      </div>
    </div>
  </section>
${GROUPS.map((group) => `
  <section aria-labelledby="${id(group)}" class="flex flex-col gap-4">
    <h2 id="${id(group)}" class="pxl-font text-(--pxl-accent)">${group}</h2>
    <div class="grid gap-5 md:grid-cols-2 xl:grid-cols-3">${CATALOG.map((entry, i) => (entry.group === group ? card(entry, i + 1) : "")).join("")}
    </div>
  </section>`).join("\n")}

  <footer class="text-sm text-(--pxl-dim)">MIT licence. The font is Press Start 2P by CodeMan38, under the SIL Open Font License.</footer>
</main>
<script src="app.js"></script>
</body>
</html>
`;

rmSync(site, { recursive: true, force: true });
mkdirSync(join(site, "fonts"), { recursive: true });
writeFileSync(join(site, "index.html"), page);
cpSync(join(root, "web", "app.js"), join(site, "app.js"));
const font = join(root, "node_modules", "@fontsource", "press-start-2p");
cpSync(join(font, "files", "press-start-2p-latin-400-normal.woff2"), join(site, "fonts", "press-start-2p-latin-400-normal.woff2"));
cpSync(join(font, "LICENSE"), join(site, "fonts", "OFL.txt"));
execFileSync(process.execPath, [join(root, "node_modules", "@tailwindcss", "cli", "dist", "index.mjs"), "-i", join(root, "web", "site.css"), "-o", join(site, "pixel.css"), "--minify"], { cwd: root, stdio: "inherit" });
console.log(`site built: ${CATALOG.length} components`);
