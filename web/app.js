// The demo page: theme and pixel size switches, copy buttons, and a few examples that react to a press.
const root = document.documentElement;
const THEMES = ["pxl-theme-dusk", "pxl-theme-pocket", "pxl-theme-arcade", "pxl-theme-paper"];

function setTheme(name) {
  if (!THEMES.includes(name)) return;
  root.classList.remove(...THEMES);
  root.classList.add(name);
  for (const tab of document.querySelectorAll("[data-theme]")) tab.setAttribute("aria-selected", String(tab.dataset.theme === name));
}
function setUnit(px) {
  root.style.setProperty("--pxl-u", `${px}px`);
  document.getElementById("unit").value = px;
  document.getElementById("unit-now").textContent = `${px}px`;
}

const asked = new URLSearchParams(location.search);
setTheme(`pxl-theme-${asked.get("theme") || "dusk"}`);
setUnit(Number(asked.get("unit")) || 4);

document.addEventListener("click", async (event) => {
  const theme = event.target.closest("[data-theme]");
  if (theme) return setTheme(theme.dataset.theme);

  const tab = event.target.closest("[role=tab]");
  if (tab) for (const other of tab.parentElement.children) other.setAttribute("aria-selected", String(other === tab));

  const copy = event.target.closest("[data-copy]");
  if (copy) {
    await navigator.clipboard.writeText(copy.closest("article").querySelector("code").textContent);
    copy.textContent = "Copied";
    setTimeout(() => (copy.textContent = "Copy"), 1200);
  }

  const replay = event.target.closest("[data-replay]");
  if (replay) {
    const number = replay.querySelector(".pxl-damage");
    number.classList.remove("pxl-damage");
    void number.offsetWidth;                 // the animation starts again only after a layout
    number.classList.add("pxl-damage");
  }

  if (event.target.closest("#strike")) {
    const boss = document.getElementById("boss");
    const left = Math.max(0, Number(boss.style.getPropertyValue("--pxl-val")) - 9);
    boss.style.setProperty("--pxl-val", left);
    boss.setAttribute("aria-valuenow", left);
    document.getElementById("says").textContent = left ? "It hardly noticed that." : "The Cellarer falls. The cellar is yours.";
  }
});
document.getElementById("unit").addEventListener("input", (event) => setUnit(event.target.value));
