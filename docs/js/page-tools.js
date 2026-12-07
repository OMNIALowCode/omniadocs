/*
 * Page tools: copy buttons on code blocks, "back to top" link, and
 * sidebar helpers (scroll the current page into view, aria-current).
 * Plain DOM APIs only; no dependency on jQuery or Bootstrap.
 */
(function () {
  "use strict";

  /* ---------- Copy button on code blocks ---------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy") ? resolve() : reject();
      } catch (e) {
        reject(e);
      } finally {
        document.body.removeChild(ta);
      }
    });
  }

  // Source markdown often indents the content of a fenced block, which shows up as
  // blank space before the code (and in the copied text). Remove the common indent and
  // the blank edges. Only plain-text blocks are touched: highlighted markup is left alone.
  function dedent(pre) {
    var code = pre.querySelector("code");
    if (!code || code.children.length) { return; }
    var lines = code.textContent.replace(/\r/g, "").replace(/\t/g, "    ").split("\n");
    while (lines.length && !lines[0].trim()) { lines.shift(); }
    while (lines.length && !lines[lines.length - 1].trim()) { lines.pop(); }
    if (!lines.length) { return; }
    var indent = Infinity;
    lines.forEach(function (l) {
      if (l.trim()) { indent = Math.min(indent, l.match(/^ */)[0].length); }
    });
    code.textContent = lines.map(function (l) {
      return l.slice(indent === Infinity ? 0 : indent).replace(/\s+$/, "");
    }).join("\n");
  }

  function addCopyButtons() {
    var blocks = document.querySelectorAll(".post-content pre");
    Array.prototype.forEach.call(blocks, function (pre) {
      // wrap the outermost code container only once
      var host = pre.closest("div.highlighter-rouge") || pre.closest(".highlight") || pre;
      if (host.getAttribute("data-copy-ready")) { return; }
      host.setAttribute("data-copy-ready", "true");
      host.classList.add("has-copy-button");
      dedent(pre);

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "copy-code-btn";
      btn.setAttribute("aria-label", "Copy code to clipboard");
      btn.innerHTML = '<i class="fa fa-clipboard" aria-hidden="true"></i><span class="copy-code-label">Copy</span>';

      var timer;
      btn.addEventListener("click", function () {
        // the button may live inside <pre>, so never include its own label in the copied text
        var code = pre.querySelector("code");
        var text;
        if (code) {
          text = code.textContent;
        } else {
          var clone = pre.cloneNode(true);
          var own = clone.querySelector(".copy-code-btn");
          if (own) { own.parentNode.removeChild(own); }
          text = clone.textContent;
        }
        copyText(text.replace(/\n$/, "")).then(function () {
          btn.classList.add("is-copied");
          btn.querySelector(".copy-code-label").textContent = "Copied";
          btn.querySelector("i").className = "fa fa-check";
        }, function () {
          btn.querySelector(".copy-code-label").textContent = "Press Ctrl+C";
        });
        clearTimeout(timer);
        timer = setTimeout(function () {
          btn.classList.remove("is-copied");
          btn.querySelector(".copy-code-label").textContent = "Copy";
          btn.querySelector("i").className = "fa fa-clipboard";
        }, 2000);
      });

      host.appendChild(btn);
    });
  }

  /* ---------- Back to top ---------- */
  function addBackToTop() {
    var link = document.createElement("a");
    link.href = "#";
    link.id = "back-to-top";
    link.setAttribute("aria-label", "Back to top");
    link.title = "Back to top";
    link.innerHTML = '<i class="fa fa-chevron-up" aria-hidden="true"></i>';
    document.body.appendChild(link);

    link.addEventListener("click", function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    var ticking = false;
    function update() {
      ticking = false;
      link.classList.toggle("is-visible", window.pageYOffset > 400);
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* ---------- Sidebar: mark + reveal the current page ---------- */
  function revealActiveSidebarItem() {
    var sidebar = document.getElementById("tg-sb-sidebar");
    var activeLink = document.querySelector("#mysidebar li.active > a");
    if (!sidebar || !activeLink) { return; }

    // the deepest active item is the page itself
    var items = document.querySelectorAll("#mysidebar li.active > a");
    var current = items[items.length - 1];
    var pageItem = null;
    Array.prototype.forEach.call(items, function (a) {
      var li = a.parentNode;
      if (!li.querySelector("ul") && !li.classList.contains("subfolders")) { pageItem = a; }
    });
    (pageItem || current).setAttribute("aria-current", "page");

    var target = pageItem || current;
    var box = sidebar.getBoundingClientRect();
    var t = target.getBoundingClientRect();
    if (t.top < box.top || t.bottom > box.bottom) {
      sidebar.scrollTop += t.top - box.top - sidebar.clientHeight / 3;
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    addCopyButtons();
    addBackToTop();
    // navgoco opens the active branch during its own ready handler
    window.setTimeout(revealActiveSidebarItem, 50);
  });
})();
