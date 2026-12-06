/*
 * Theme toggle (light / dark / follow system).
 * The initial data-theme is applied by a tiny inline script in head.html to
 * avoid a flash of the wrong theme; this file only wires the header button.
 */
(function () {
  var KEY = "omnia-docs-theme";

  function systemPrefersDark() {
    return !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  }

  function currentTheme() {
    var attr = document.documentElement.getAttribute("data-theme");
    if (attr === "dark" || attr === "light") { return attr; }
    return systemPrefersDark() ? "dark" : "light";
  }

  function reflect(btn) {
    var dark = currentTheme() === "dark";
    var icon = btn.querySelector("i");
    if (icon) { icon.className = "fa " + (dark ? "fa-sun-o" : "fa-moon-o"); }
    btn.setAttribute("aria-pressed", dark ? "true" : "false");
    btn.setAttribute("title", dark ? "Switch to light theme" : "Switch to dark theme");
    var label = btn.querySelector(".sr-only");
    if (label) { label.textContent = dark ? "Switch to light theme" : "Switch to dark theme"; }
  }

  document.addEventListener("DOMContentLoaded", function () {
    var btn = document.getElementById("theme-toggle");
    if (!btn) { return; }
    reflect(btn);
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      var next = currentTheme() === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem(KEY, next); } catch (err) { /* storage blocked: ignore */ }
      reflect(btn);
    });
  });
})();
