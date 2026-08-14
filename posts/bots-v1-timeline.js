/* bots-v1-timeline.js — manual light/dark override for the BOTS v1 timeline visual */

function toggleTheme() {
    const root = document.documentElement;
    const cur = root.getAttribute("data-theme");
    root.setAttribute("data-theme", cur === "dark" ? "light" : "dark");
}

(function setupThemeToggle() {
    const btn = document.getElementById("theme-toggle-btn");
    if (btn) btn.addEventListener("click", toggleTheme);
})();
