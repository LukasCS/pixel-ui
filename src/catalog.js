// The 50 components: name, class, what it is for, and a working example. The demo site and the tests are
// both made from this list, so the documentation cannot drift away from the plugin.

/** A tiny pixel drawing as inline SVG. rows: strings of palette keys, "." is empty. */
export const sprite = (rows, palette, label = "") => {
  const cells = rows.flatMap((row, y) => [...row].map((key, x) => (key === "." ? "" : `<rect x="${x}" y="${y}" width="1" height="1" fill="${palette[key]}"/>`))).join("");
  return `<svg viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${cells}</svg>`;
};
const SWORD = sprite([".......s", "......ss", ".....ss.", "g...ss..", ".g.ss...", "..gs....", ".b.g....", "b...g..."], { s: "#dfe7f2", g: "#ffcc33", b: "#8a5a2b" });
const POTION = sprite(["..cccc..", "...gg...", "...gg...", "..grrg..", ".grrrrg.", ".grwrrg.", ".grrrrg.", "..gggg.."], { c: "#8a5a2b", g: "#dfe7f2", r: "#ff5d6c", w: "#ffffff" });
const SHIELD = sprite([".bbbbbb.", "bwwbbddb", "bwbbbbdb", "bbbyybbb", "bbbyybbb", ".bbbbbb.", "..bbbb..", "...bb..."], { b: "#3f7fd9", w: "#a9cbff", d: "#2b5aa0", y: "#ffcc33" });
const KEY = sprite(["........", ".yyy....", "y...y...", "y...yyyy", "y...y.y.", ".yyy..y.", "........", "........"], { y: "#ffcc33" });
const FACE = (label) => sprite(["..hhhh..", ".hhhhhh.", "hhsssshh", "hsessesh", "hsssssss", ".ssmmss.", "..ssss..", ".tttttt."], { h: "#7a3b1e", s: "#f2c59c", e: "#1b1730", m: "#b3564a", t: "#3f7fd9" }, label);

export const GROUPS = ["Frames", "Controls", "Heads-up display", "Text and effects"];

export const CATALOG = [
  // ---- Frames ----
  { group: "Frames", name: "Panel", cls: "pxl-panel", about: "The basic framed box.", html: `<div class="pxl-panel">A framed box.</div>` },
  { group: "Frames", name: "Window", cls: "pxl-window", about: "A panel with a title bar: a header element, then the content.",
    html: `<section class="pxl-window w-64"><header>Options <button type="button" aria-label="Close">x</button></header><div>Sound, controls, save.</div></section>` },
  { group: "Frames", name: "Dialog box", cls: "pxl-dialog", about: "The talking box of a role-playing game. data-name adds the speaker.",
    html: `<p class="pxl-dialog w-72" data-name="Marta">The cellar? Nobody goes down there.</p>` },
  { group: "Frames", name: "Speech bubble", cls: "pxl-bubble", about: "A bubble with a stepped tail.", html: `<p class="pxl-bubble inline-block">Psst. Over here!</p>` },
  { group: "Frames", name: "Card", cls: "pxl-card", about: "A panel with a hard drop shadow that lifts on hover.",
    html: `<article class="pxl-card w-56"><b class="text-(--pxl-accent)">Iron Sword</b><br>Attack +3</article>` },
  { group: "Frames", name: "Divider", cls: "pxl-divider", about: "A dashed line.", html: `<hr class="pxl-divider w-56">` },
  { group: "Frames", name: "Screen", cls: "pxl-screen", about: "A display with scanlines and a dark edge.", html: `<div class="pxl-screen w-56 text-center">INSERT COIN</div>` },
  { group: "Frames", name: "Modal", cls: "pxl-modal", about: "A dimmed layer that centres what is inside. Fixed to the window; here held in a box.",
    html: `<div class="relative h-36 w-64"><div class="pxl-modal absolute"><div class="pxl-panel">Game paused</div></div></div>` },
  { group: "Frames", name: "Tooltip", cls: "pxl-tooltip", about: "data-tip shows on hover and on keyboard focus.",
    html: `<button type="button" class="pxl-btn pxl-tooltip" data-tip="Restores 20 HP">Potion</button>` },
  { group: "Frames", name: "Toast", cls: "pxl-toast", about: "A message that steps in from the side.", html: `<div class="pxl-toast" role="status">Game saved.</div>` },

  // ---- Controls ----
  { group: "Controls", name: "Button", cls: "pxl-btn", about: "Sinks when pressed. Any theme colour: pxl-face-good, pxl-face-bad, pxl-face-sky-600.",
    html: `<div class="flex flex-wrap gap-2"><button type="button" class="pxl-btn">Start</button><button type="button" class="pxl-btn pxl-face-accent">Continue</button><button type="button" class="pxl-btn" disabled>Locked</button></div>` },
  { group: "Controls", name: "Round button", cls: "pxl-btn-round", about: "An action button with stepped corners.",
    html: `<div class="flex gap-3"><button type="button" class="pxl-btn-round">A</button><button type="button" class="pxl-btn-round pxl-accent-sky-400 text-black">B</button></div>` },
  { group: "Controls", name: "Direction pad", cls: "pxl-dpad", about: "Four buttons in the order up, left, right, down.",
    html: `<div class="pxl-dpad"><button type="button" aria-label="Up"></button><button type="button" aria-label="Left"></button><button type="button" aria-label="Right"></button><button type="button" aria-label="Down"></button></div>` },
  { group: "Controls", name: "Input", cls: "pxl-input", about: "A sunken text field. The outline takes the focus colour.",
    html: `<label class="pxl-font">Name<input class="pxl-input mt-2 w-56" value="Ana"></label>` },
  { group: "Controls", name: "Text area", cls: "pxl-textarea", about: "The same, for more lines.",
    html: `<label class="pxl-font">Note<textarea class="pxl-textarea mt-2 w-56">Day 1. Rain.</textarea></label>` },
  { group: "Controls", name: "Select", cls: "pxl-select", about: "A select with a stepped arrow.",
    html: `<label class="pxl-font">Class<select class="pxl-select mt-2 w-56"><option>Knight</option><option>Mage</option><option>Thief</option></select></label>` },
  { group: "Controls", name: "Checkbox", cls: "pxl-checkbox", about: "A square box.",
    html: `<label class="pxl-font flex items-center gap-3"><input type="checkbox" class="pxl-checkbox" checked> Music</label>` },
  { group: "Controls", name: "Radio", cls: "pxl-radio", about: "A box with stepped corners.",
    html: `<div class="pxl-font flex flex-col gap-3"><label class="flex items-center gap-3"><input type="radio" name="mode" class="pxl-radio" checked> Easy</label><label class="flex items-center gap-3"><input type="radio" name="mode" class="pxl-radio"> Hard</label></div>` },
  { group: "Controls", name: "Toggle", cls: "pxl-toggle", about: "A checkbox drawn as a switch.",
    html: `<label class="pxl-font flex items-center gap-3"><input type="checkbox" role="switch" class="pxl-toggle" checked> Rumble</label>` },
  { group: "Controls", name: "Slider", cls: "pxl-slider", about: "A range input.",
    html: `<label class="pxl-font">Volume<br><input type="range" class="pxl-slider mt-2 w-56" value="70"></label>` },
  { group: "Controls", name: "Tabs", cls: "pxl-tabs", about: "aria-selected marks the open tab.",
    html: `<div class="pxl-tabs" role="tablist" aria-label="Menu"><button type="button" role="tab" aria-selected="true">Items</button><button type="button" role="tab" aria-selected="false">Magic</button><button type="button" role="tab" aria-selected="false">Map</button></div>` },
  { group: "Controls", name: "Menu", cls: "pxl-menu", about: "A list with a blinking cursor on the pointed or focused entry.",
    html: `<nav class="pxl-menu w-48" aria-label="Main menu"><a href="#menu" aria-current="true">New game</a><a href="#menu">Continue</a><a href="#menu">Options</a></nav>` },
  { group: "Controls", name: "Pagination", cls: "pxl-pagination", about: "aria-current marks the page.",
    html: `<nav class="pxl-pagination" aria-label="Pages"><a href="#pagination">1</a><a href="#pagination" aria-current="page">2</a><a href="#pagination">3</a></nav>` },
  { group: "Controls", name: "Key", cls: "pxl-key", about: "A key cap, for control hints.",
    html: `<p class="pxl-font flex items-center gap-2"><kbd class="pxl-key">W</kbd><kbd class="pxl-key">A</kbd><kbd class="pxl-key">S</kbd><kbd class="pxl-key">D</kbd> move</p>` },
  { group: "Controls", name: "Link", cls: "pxl-link", about: "Underlined with a pixel line; inverts on hover.", html: `<a class="pxl-link" href="#link">Read the manual</a>` },

  // ---- Heads-up display ----
  { group: "Heads-up display", name: "Bar", cls: "pxl-bar", about: "A value from 0 to 100: pxl-val-64, or style=\"--pxl-val: 64\" for live values.",
    html: `<div class="pxl-bar pxl-val-64 w-56" role="progressbar" aria-label="Experience" aria-valuenow="64" aria-valuemin="0" aria-valuemax="100"></div>` },
  { group: "Heads-up display", name: "Health bar", cls: "pxl-hp", about: "Turns from green to red by itself as the value falls.",
    html: `<div class="flex w-56 flex-col gap-2"><div class="pxl-hp pxl-val-90" role="progressbar" aria-label="Health of Ana" aria-valuenow="90" aria-valuemin="0" aria-valuemax="100"></div><div class="pxl-hp pxl-val-45" role="progressbar" aria-label="Health of Beto" aria-valuenow="45" aria-valuemin="0" aria-valuemax="100"></div><div class="pxl-hp pxl-val-12" role="progressbar" aria-label="Health of Caro" aria-valuenow="12" aria-valuemin="0" aria-valuemax="100"></div></div>` },
  { group: "Heads-up display", name: "Segments", cls: "pxl-segments", about: "pxl-val of pxl-max blocks: ammunition, energy cells.",
    html: `<div class="pxl-segments pxl-val-4 pxl-max-6 w-56" role="img" aria-label="Energy: 4 of 6"></div>` },
  { group: "Heads-up display", name: "Hearts", cls: "pxl-hearts", about: "pxl-val of pxl-max hearts. Half hearts with style=\"--pxl-val: 2.5\".",
    html: `<span class="pxl-hearts pxl-max-5" style="--pxl-val: 3.5" role="img" aria-label="Lives: 3 and a half of 5"></span>` },
  { group: "Heads-up display", name: "Coin counter", cls: "pxl-coins", about: "A number with a turning coin.", html: `<span class="pxl-coins">x 128</span>` },
  { group: "Heads-up display", name: "Slot", cls: "pxl-slot", about: "An inventory slot. data-count shows a number; aria-selected marks it.",
    html: `<div class="flex gap-2"><button type="button" class="pxl-slot" aria-label="Sword" aria-selected="true">${SWORD}</button><button type="button" class="pxl-slot" data-count="3" aria-label="Potion, 3">${POTION}</button><button type="button" class="pxl-slot" aria-label="Empty slot"></button></div>` },
  { group: "Heads-up display", name: "Inventory", cls: "pxl-inventory", about: "A grid of slots. Columns: style=\"--pxl-cols: 4\".",
    html: `<div class="pxl-inventory" style="--pxl-cols: 4"><button type="button" class="pxl-slot" aria-label="Sword">${SWORD}</button><button type="button" class="pxl-slot" data-count="3" aria-label="Potion, 3">${POTION}</button><button type="button" class="pxl-slot" aria-label="Shield">${SHIELD}</button><button type="button" class="pxl-slot" aria-label="Key">${KEY}</button><button type="button" class="pxl-slot" aria-label="Empty slot"></button><button type="button" class="pxl-slot" aria-label="Empty slot"></button><button type="button" class="pxl-slot" aria-label="Empty slot"></button><button type="button" class="pxl-slot" aria-label="Empty slot"></button></div>` },
  { group: "Heads-up display", name: "Cooldown", cls: "pxl-cooldown", about: "Darkens the part of a slot that is still waiting: pxl-val is the percentage left.",
    html: `<div class="flex gap-2"><button type="button" class="pxl-slot pxl-cooldown pxl-val-70" aria-label="Shield, ready in 7 seconds">${SHIELD}</button><button type="button" class="pxl-slot pxl-cooldown pxl-val-25" aria-label="Potion, ready in 2 seconds">${POTION}</button></div>` },
  { group: "Heads-up display", name: "Boss bar", cls: "pxl-boss", about: "A wide bar with the name above it, from data-name.",
    html: `<div class="pxl-boss pxl-font pxl-val-62 w-64" data-name="The Cellarer" role="progressbar" aria-label="Health of The Cellarer" aria-valuenow="62" aria-valuemin="0" aria-valuemax="100"></div>` },
  { group: "Heads-up display", name: "Level", cls: "pxl-level", about: "A level badge.", html: `<span class="pxl-level">12</span>` },
  { group: "Heads-up display", name: "Stat row", cls: "pxl-stat", about: "A name, a dotted line, a value.",
    html: `<div class="flex w-56 flex-col gap-2"><div class="pxl-stat"><span>Strength</span><span>14</span></div><div class="pxl-stat"><span>Luck</span><span>3</span></div></div>` },
  { group: "Heads-up display", name: "Scoreboard", cls: "pxl-score", about: "A table for high scores. The first row is the winner.",
    html: `<table class="pxl-score"><thead><tr><th scope="col">#</th><th scope="col">Name</th><th scope="col">Score</th></tr></thead><tbody><tr><td>1</td><td>ANA</td><td>48200</td></tr><tr><td>2</td><td>BET</td><td>31750</td></tr><tr><td>3</td><td>CAR</td><td>9900</td></tr></tbody></table>` },
  { group: "Heads-up display", name: "Minimap", cls: "pxl-minimap", about: "A grid with markers placed by --pxl-x and --pxl-y in percent. data-me blinks.",
    html: `<div class="pxl-minimap" role="img" aria-label="Map: you are in the middle, two enemies to the north"><i data-me style="--pxl-x: 46; --pxl-y: 54"></i><i class="text-(--pxl-bad)" style="--pxl-x: 20; --pxl-y: 18"></i><i class="text-(--pxl-bad)" style="--pxl-x: 72; --pxl-y: 26"></i></div>` },
  { group: "Heads-up display", name: "Timer", cls: "pxl-timer", about: "A sunken display for a clock or a countdown.", html: `<time class="pxl-timer" datetime="PT1M27S">01:27</time>` },
  { group: "Heads-up display", name: "Combo", cls: "pxl-combo", about: "A counter that pops each time it is shown.", html: `<span class="pxl-combo">x7</span>` },
  { group: "Heads-up display", name: "Damage number", cls: "pxl-damage", about: "Floats up and fades. data-crit makes it a critical hit. Press to see it again.",
    html: `<button type="button" class="pxl-btn" data-replay>Hit <span class="pxl-damage" data-crit>-24</span></button>` },
  { group: "Heads-up display", name: "Quest", cls: "pxl-quest", about: "A line of a quest log. data-done strikes it out.",
    html: `<ul class="flex flex-col gap-2"><li class="pxl-quest" data-done>Find the key</li><li class="pxl-quest">Open the trapdoor</li></ul>` },
  { group: "Heads-up display", name: "Avatar", cls: "pxl-avatar", about: "A portrait frame. Images inside stay sharp when scaled.", html: `<span class="pxl-avatar">${FACE("Portrait of Ana")}</span>` },
  { group: "Heads-up display", name: "Badge", cls: "pxl-badge", about: "A small label. With an accent of your own, set the text colour that can be read on it.", html: `<span class="pxl-badge">New</span> <span class="pxl-badge pxl-accent-sky-300 text-black">Rare</span>` },

  // ---- Text and effects ----
  { group: "Text and effects", name: "Title", cls: "pxl-title", about: "Large writing with a hard double shadow.", html: `<p class="pxl-title">Game over</p>` },
  { group: "Text and effects", name: "Blink", cls: "pxl-blink", about: "On and off, without fading.", html: `<span class="pxl-font pxl-blink">Press start</span>` },
  { group: "Text and effects", name: "Typewriter", cls: "pxl-type", about: "Writes itself letter by letter. pxl-chars is the number of letters.",
    html: `<span class="pxl-type pxl-chars-18">It is dark here...</span>` },
  { group: "Text and effects", name: "Marquee", cls: "pxl-marquee", about: "Text that runs through, in steps.", html: `<div class="pxl-marquee w-56"><span>High score 48200 by ANA</span></div>` },
  { group: "Text and effects", name: "Loading dots", cls: "pxl-loading", about: "Three squares, one after the other.", html: `<span class="pxl-font">Loading <span class="pxl-loading" role="img" aria-label=""></span></span>` },
  { group: "Text and effects", name: "Spinner", cls: "pxl-spinner", about: "Eight squares in a circle.", html: `<span class="pxl-spinner" role="img" aria-label="Loading"></span>` },
];
