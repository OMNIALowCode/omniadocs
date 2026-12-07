/*
 * Full-text site search (Lunr.js), replacing SimpleJekyllSearch.
 *  - indexes title, keywords, summary AND page body (search.json)
 *  - ranks title matches highest; every typed word must match (prefix match)
 *  - shows a highlighted snippet, supports keyboard navigation
 *  - "/" or Ctrl/Cmd+K focuses the search box
 * The index is downloaded lazily the first time the box gets focus.
 */
(function () {
  "use strict";

  var input = document.getElementById("search-input");
  var list = document.getElementById("results-container");
  if (!input || !list) { return; }

  var DATA_URL = input.getAttribute("data-source") || "search.json";
  var NO_RESULTS = input.getAttribute("data-no-results") || "No results found.";
  var MAX_RESULTS = 8;

  var docs = [];
  var index = null;
  var loading = null;
  var active = -1;
  var items = [];

  /* ---------- ARIA ---------- */
  input.setAttribute("role", "combobox");
  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("aria-controls", "results-container");
  input.setAttribute("aria-expanded", "false");
  input.setAttribute("autocomplete", "off");
  input.setAttribute("aria-label", "Search the documentation");
  list.setAttribute("role", "listbox");

  /* ---------- helpers ---------- */
  function clean(text) {
    // drop leftover Liquid/Jekyll tags from raw page sources
    return String(text || "")
      .replace(/\{%[\s\S]*?%\}/g, " ")
      .replace(/\{\{[\s\S]*?\}\}/g, " ")
      .replace(/&nbsp;|&#\d+;|&[a-z]+;/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  function terms(q) {
    return q.toLowerCase().split(/[^a-z0-9À-ɏ_#.]+/i).filter(function (t) { return t.length > 0; });
  }

  function highlight(text, ts) {
    var safe = esc(text);
    if (!ts.length) { return safe; }
    var re = new RegExp("(" + ts.map(function (t) { return escRe(esc(t)); }).join("|") + ")", "ig");
    return safe.replace(re, "<mark>$1</mark>");
  }

  function snippet(doc, ts) {
    var body = doc.body;
    var lower = body.toLowerCase();
    var at = -1;
    for (var i = 0; i < ts.length; i++) {
      var p = lower.indexOf(ts[i]);
      if (p !== -1 && (at === -1 || p < at)) { at = p; }
    }
    if (at === -1) { return doc.summary ? doc.summary.slice(0, 140) : body.slice(0, 140); }
    var start = Math.max(0, at - 50);
    var end = Math.min(body.length, at + 110);
    return (start > 0 ? "…" : "") + body.slice(start, end) + (end < body.length ? "…" : "");
  }

  /* ---------- index ---------- */
  function load() {
    if (loading) { return loading; }
    if (typeof lunr === "undefined") { return Promise.reject(new Error("lunr not loaded")); }
    loading = fetch(DATA_URL, { credentials: "same-origin" })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        docs = data.map(function (d, i) {
          return {
            id: String(i),
            title: clean(d.title),
            keywords: clean(d.keywords),
            summary: clean(d.summary),
            body: clean(d.body),
            url: d.url
          };
        });
        index = lunr(function () {
          this.ref("id");
          this.field("title", { boost: 10 });
          this.field("keywords", { boost: 5 });
          this.field("summary", { boost: 3 });
          this.field("body");
          this.metadataWhitelist = [];
          var self = this;
          docs.forEach(function (d) { self.add(d); });
        });
      });
    return loading;
  }

  function run(q, required) {
    var ts = terms(q);
    if (!ts.length) { return []; }
    var hits = index.query(function (query) {
      ts.forEach(function (t) {
        var presence = required ? lunr.Query.presence.REQUIRED : lunr.Query.presence.OPTIONAL;
        query.term(t, { wildcard: lunr.Query.wildcard.TRAILING, presence: presence });
        query.term(t, { boost: 5, presence: lunr.Query.presence.OPTIONAL });
        if (t.length > 4) {
          query.term(t, { editDistance: 1, boost: 0.5, presence: lunr.Query.presence.OPTIONAL });
        }
      });
    });
    return hits;
  }

  function search(q) {
    var hits = run(q, true);
    if (!hits.length && terms(q).length > 1) { hits = run(q, false); }
    return hits.slice(0, MAX_RESULTS).map(function (h) { return docs[parseInt(h.ref, 10)]; });
  }

  /* ---------- rendering ---------- */
  function setActive(i) {
    if (!items.length) { active = -1; return; }
    active = (i + items.length) % items.length;
    items.forEach(function (li, n) {
      var on = n === active;
      li.classList.toggle("is-active", on);
      li.setAttribute("aria-selected", on ? "true" : "false");
    });
    input.setAttribute("aria-activedescendant", items[active].id);
    var el = items[active];
    if (el.scrollIntoView) { el.scrollIntoView({ block: "nearest" }); }
  }

  function render(results, q) {
    var ts = terms(q);
    list.innerHTML = "";
    items = [];
    active = -1;
    input.removeAttribute("aria-activedescendant");

    if (!results.length) {
      var none = document.createElement("li");
      none.className = "search-empty";
      none.textContent = NO_RESULTS;
      list.appendChild(none);
      input.setAttribute("aria-expanded", "true");
      return;
    }

    results.forEach(function (d, n) {
      var li = document.createElement("li");
      li.id = "search-result-" + n;
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", "false");
      li.innerHTML =
        '<a href="' + esc(d.url) + '">' +
        '<span class="search-title">' + highlight(d.title, ts) + "</span>" +
        '<span class="search-snippet">' + highlight(snippet(d, ts), ts) + "</span>" +
        "</a>";
      li.addEventListener("mousemove", function () { if (active !== n) { setActive(n); } });
      list.appendChild(li);
      items.push(li);
    });
    input.setAttribute("aria-expanded", "true");
    setActive(0);
  }

  function clear() {
    list.innerHTML = "";
    items = [];
    active = -1;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  }

  /* ---------- events ---------- */
  var timer;
  function onInput() {
    var q = input.value.trim();
    clearTimeout(timer);
    if (!q) { clear(); return; }
    timer = setTimeout(function () {
      load().then(function () {
        if (input.value.trim() === q) { render(search(q), q); }
      }, function () {
        list.innerHTML = '<li class="search-empty">Search is unavailable right now.</li>';
      });
    }, 120);
  }

  input.addEventListener("focus", function () { load().catch(function () {}); });
  input.addEventListener("input", onInput);

  input.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive(active + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
    else if (e.key === "Enter") {
      if (active > -1 && items[active]) {
        e.preventDefault();
        window.location.href = items[active].querySelector("a").getAttribute("href");
      }
    } else if (e.key === "Escape") {
      if (input.value) { input.value = ""; clear(); } else { input.blur(); }
    }
  });

  document.addEventListener("click", function (e) {
    if (!e.target.closest || !e.target.closest("#search-demo-container")) { clear(); }
  });

  document.addEventListener("keydown", function (e) {
    var tag = (e.target && e.target.tagName) || "";
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable);
    var shortcut = (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) ||
                   ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k");
    if (shortcut) {
      e.preventDefault();
      var menu = document.getElementById("bs-example-navbar-collapse-1");
      if (menu && !menu.classList.contains("in") && window.jQuery && menu.offsetParent === null) {
        window.jQuery(menu).collapse("show");
      }
      input.focus();
      input.select();
    }
  });
})();
