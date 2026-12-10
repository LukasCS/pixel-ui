// Four palettes. Every theme defines the same variables; tests check that, and that text can be read on
// every surface it is put on (WCAG contrast 4.5 to 1).
//
// bg: the page.  face / lite / shade: a raised surface and its bevel.  well: a sunken surface (inputs, bars).
// ink: outlines.  text / dim: writing.  accent + on-accent: the highlight and writing on it.
// good / warn / bad: signals.  focus: the keyboard focus ring.
export const THEMES = {
  dusk: {
    bg: "#1b1730", face: "#3b3566", lite: "#5d569a", shade: "#262147", well: "#120f22", ink: "#08060f", text: "#f2efff", dim: "#bdb8e3",
    accent: "#ffcc33", "on-accent": "#1b1300", good: "#5fd38d", warn: "#ffb347", bad: "#ff7f8a", focus: "#7df9ff",
  },
  pocket: {
    bg: "#0f380f", face: "#306230", lite: "#8bac0f", shade: "#1d4a1d", well: "#0a280a", ink: "#051505", text: "#e0f0a0", dim: "#c4dc6a",
    accent: "#cfe85a", "on-accent": "#0f380f", good: "#9bbc0f", warn: "#e0f0a0", bad: "#d8f070", focus: "#ffffff",
  },
  arcade: {
    bg: "#000000", face: "#14142b", lite: "#2e2e5e", shade: "#0a0a18", well: "#000000", ink: "#00e5ff", text: "#ffffff", dim: "#aab0d6",
    accent: "#ff4fdc", "on-accent": "#000000", good: "#39ff14", warn: "#ffe600", bad: "#ff5a5a", focus: "#ffffff",
  },
  paper: {
    bg: "#f3ead7", face: "#fffaf0", lite: "#ffffff", shade: "#d9ccb0", well: "#ece1c8", ink: "#2b2118", text: "#2b2118", dim: "#5f4f3c",
    accent: "#a8231c", "on-accent": "#ffffff", good: "#1e6e38", warn: "#8a5000", bad: "#a8231c", focus: "#0b57d0",
  },
};
export const THEME_NAMES = Object.keys(THEMES);

// Which writing sits on which surface somewhere in the components.
export const PAIRS = [
  ["text", "bg"], ["text", "face"], ["text", "well"], ["dim", "bg"], ["dim", "face"], ["dim", "well"], ["on-accent", "accent"],
  ["accent", "bg"], ["accent", "face"], ["accent", "well"], ["warn", "bg"], ["warn", "face"], ["bad", "bg"], ["bad", "face"], ["bg", "text"],
];

const channel = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
export const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16) / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
