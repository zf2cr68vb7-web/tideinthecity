/* TideInTheCity entrance and scroll reveals.
   Progressive enhancement: nothing is hidden until this file adds
   "motion" to <html>. If this script fails, is missing, or the visitor
   prefers reduced motion, the page shows normally with no animation.
   Reveals use IntersectionObserver (no scroll listeners). */
(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!("IntersectionObserver" in window) || (reduce && reduce.matches)) return;

  root.classList.add("motion");
  window.__tideMotionReady = true;

  var EASE_DONE_MS = 2600; // longer than the longest delay + duration
  var io = null;

  function markDone(el) {
    window.setTimeout(function () {
      el.classList.add("is-done");
      el.style.removeProperty("--d");
    }, EASE_DONE_MS);
  }

  function reveal(el) {
    if (el.classList.contains("is-in")) return;
    el.classList.add("is-in");
    if (io) io.unobserve(el);
    markDone(el);
  }

  io = new IntersectionObserver(function (entries) {
    // Stagger items that enter together, in document order.
    var hits = entries.filter(function (e) { return e.isIntersecting; })
      .map(function (e) { return e.target; });
    hits.sort(function (a, b) {
      return (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1;
    });
    hits.forEach(function (el, i) {
      var step = parseInt(el.getAttribute("data-reveal-step") || "80", 10);
      var max = parseInt(el.getAttribute("data-reveal-max") || "6", 10);
      if (!el.style.getPropertyValue("--d")) {
        el.style.setProperty("--d", Math.min(i, max) * step + "ms");
      }
      reveal(el);
    });
  }, { rootMargin: "0px 0px 0px 0px", threshold: 0.01 });

  function prepare(el, opts) {
    if (!el || el.hasAttribute("data-reveal")) return;
    opts = opts || {};
    el.setAttribute("data-reveal", opts.kind || "up");
    if (opts.step) el.setAttribute("data-reveal-step", String(opts.step));
    // Anything already scrolled past (e.g. restored scroll position) shows at once.
    var r = el.getBoundingClientRect();
    if (r.bottom < 0) {
      el.style.setProperty("--d", "0ms");
      el.classList.add("is-in", "is-done");
      return;
    }
    io.observe(el);
  }

  function prepareAll(list, opts) {
    Array.prototype.forEach.call(list, function (el) { prepare(el, opts); });
  }

  var page = document.body.getAttribute("data-page");

  // Hero words: if they are on screen at load, the CSS load animation plays.
  // On tall desktop layouts the words sit below the photo, so reveal them
  // with the same staggered rise as the visitor scrolls down to them.
  if (page === "home") {
    var heroWords = document.querySelectorAll(".hero-inner > *");
    var first = heroWords[0];
    if (first && first.getBoundingClientRect().top > window.innerHeight * 0.85) {
      document.querySelector(".hero").classList.add("hero-scroll");
      Array.prototype.forEach.call(heroWords, function (el, i) {
        el.style.setProperty("--d", (i * 140) + "ms");
        prepare(el);
      });
    }
  }

  if (page === "home") {
    prepareAll(document.querySelectorAll(".links > .section-title"));
    prepareAll(document.querySelectorAll(".link-list > li"), { step: 70 });
    prepareAll(document.querySelectorAll(".links > .shop-merch"));
    prepareAll(document.querySelectorAll(".links > .support"));
    prepareAll(document.querySelectorAll(".teaser-card"), { kind: "rise" });
    prepareAll(document.querySelectorAll(".ad-card"), { kind: "rise" });
  } else {
    prepareAll(document.querySelectorAll(".video-toolbar, .video-more"));
    prepareAll(document.querySelectorAll(".upcoming > .section-title, .gallery-section > .section-title, .gallery-hint"));
    prepareAll(document.querySelectorAll("#rideout-list"));
    prepareAll(document.querySelectorAll(".contact-form"), { kind: "rise" });
    prepareAll(document.querySelectorAll(".merch-card"), { kind: "rise", step: 80 });
    prepareAll(document.querySelectorAll(".gear-card"), { kind: "rise", step: 80 });
  }
  prepareAll(document.querySelectorAll(".site-footer .footer-inner"));

  // Content injected later by videos.js / rideouts.js (cards, gallery tiles,
  // fallback messages). Watch those containers and reveal new children.
  function scanDynamic(container, selector, opts) {
    if (!container) return;
    prepareAll(container.querySelectorAll(selector), opts);
  }
  function watch(id, selector, opts) {
    var c = document.getElementById(id);
    if (!c) return;
    scanDynamic(c, selector, opts);
    if (!("MutationObserver" in window)) return;
    new MutationObserver(function () { scanDynamic(c, selector, opts); })
      .observe(c, { childList: true, subtree: true });
  }
  watch("video-grid", ":scope > *", { step: 60, kind: "rise" });
  watch("gallery", ".tile", { step: 50, kind: "rise" });

  // Keyboard users: if focus lands on something still hidden, show it.
  document.addEventListener("focusin", function (e) {
    var el = e.target.closest && e.target.closest("[data-reveal]:not(.is-in)");
    if (el) reveal(el);
    var within = e.target.closest && e.target.closest("[data-reveal]");
    if (within) reveal(within);
  });

  // If the visitor turns on reduced motion while the page is open, show everything.
  if (reduce && reduce.addEventListener) {
    reduce.addEventListener("change", function (ev) {
      if (ev.matches) {
        root.classList.remove("motion");
        io.disconnect();
      }
    });
  }

  // Safety net: if anything is in view but somehow never revealed, show it.
  window.addEventListener("load", function () {
    window.setTimeout(function () {
      var vh = window.innerHeight;
      document.querySelectorAll("[data-reveal]:not(.is-in)").forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < vh && r.bottom > 0) reveal(el);
      });
    }, 4000);
  });
})();
