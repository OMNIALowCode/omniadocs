/*
 * Click-to-zoom for screenshots in page content.
 * Only images that are displayed smaller than their real size get the zoom
 * behaviour, so small icons and already-full-size images are left alone.
 * Images wrapped in a link keep their link behaviour. Plain DOM, no dependencies.
 */
(function () {
  "use strict";

  var MIN_GAIN = 24; // natural width must exceed the displayed width by this many px

  var overlay = null;
  var zoomImg = null;
  var closeBtn = null;
  var lastFocus = null;

  function qualifies(img) {
    if (!img.closest(".post-content")) { return false; }
    if (img.closest("a")) { return false; }
    if (img.classList.contains("inline") || img.closest(".fa, .navbar, #mysidebar")) { return false; }
    if (!img.complete || !img.naturalWidth) { return false; }
    return img.naturalWidth > img.clientWidth + MIN_GAIN;
  }

  function mark(img) {
    if (qualifies(img)) {
      img.classList.add("zoomable");
      img.setAttribute("tabindex", "0");
      img.setAttribute("role", "button");
      if (!img.getAttribute("aria-label")) {
        img.setAttribute("aria-label", (img.alt ? img.alt + " - " : "") + "click to enlarge");
      }
    }
  }

  function build() {
    overlay = document.createElement("div");
    overlay.id = "img-zoom";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Image preview");
    overlay.hidden = true;

    closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "img-zoom-close";
    closeBtn.setAttribute("aria-label", "Close image preview");
    closeBtn.innerHTML = "&times;";

    zoomImg = document.createElement("img");
    zoomImg.alt = "";

    overlay.appendChild(closeBtn);
    overlay.appendChild(zoomImg);
    document.body.appendChild(overlay);

    overlay.addEventListener("click", function (e) {
      if (e.target !== zoomImg) { close(); }
    });
  }

  function open(img) {
    if (!overlay) { build(); }
    lastFocus = img;
    zoomImg.src = img.currentSrc || img.src;
    zoomImg.alt = img.alt || "";
    overlay.hidden = false;
    document.documentElement.classList.add("img-zoom-open");
    closeBtn.focus();
  }

  function close() {
    if (!overlay || overlay.hidden) { return; }
    overlay.hidden = true;
    zoomImg.removeAttribute("src");
    document.documentElement.classList.remove("img-zoom-open");
    if (lastFocus && lastFocus.focus) { lastFocus.focus(); }
  }

  // images in hidden tabs have no size at load time, so re-check when the pointer reaches them
  document.addEventListener("mouseover", function (e) {
    var img = e.target;
    if (img && img.tagName === "IMG" && img.closest(".post-content") && !img.classList.contains("zoomable")) { mark(img); }
  });

  document.addEventListener("click", function (e) {
    var img = e.target;
    if (img && img.tagName === "IMG" && qualifies(img)) {
      e.preventDefault();
      open(img);
    }
  });

  document.addEventListener("keydown", function (e) {
    if (overlay && !overlay.hidden) {
      if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "Tab") { e.preventDefault(); closeBtn.focus(); } // keep focus inside the dialog
      return;
    }
    var t = e.target;
    if ((e.key === "Enter" || e.key === " ") && t && t.tagName === "IMG" && t.classList.contains("zoomable")) {
      e.preventDefault();
      open(t);
    }
  });

  document.addEventListener("DOMContentLoaded", function () {
    var imgs = document.querySelectorAll(".post-content img");
    Array.prototype.forEach.call(imgs, function (img) {
      if (img.complete) { mark(img); }
      else { img.addEventListener("load", function () { mark(img); }, { once: true }); }
    });
  });
})();
