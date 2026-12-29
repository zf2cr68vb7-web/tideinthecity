/* TideInTheCity entrance and scroll reveals.
   Progressive enhancement: nothing is hidden until this file adds
   "motion" to <html>. If this script fails, is missing, or the visitor
   prefers reduced motion, the page shows normally with no animation. */
(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!("IntersectionObserver" in window) || (reduce && reduce.matches)) return;

  root.classList.add("motion");
  window.__tideMotionReady = true;

  var EASE_DONE_MS = 1400;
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
    var hits = entries.filter(function (e) { return e.isIntersecting; })
      .map(function (e) { return e.target; });
    hits.sort(function (a, b) {
      return (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1;
    });
    hits.forEach(function (el, i) {
      var step = parseInt(el.getAttribute("data-reveal-step") || "70", 10);
      var max = parseInt(el.getAttribute("data-reveal-max") || "4", 10);
      if (!el.style.getPropertyValue("--d")) {
        el.style.setProperty("--d", Math.min(i, max) * step + "ms");
      }
      reveal(el);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

  function prepare(el, opts) {
    if (!el) return;
    opts = opts || {};
    if (!el.hasAttribute("data-reveal")) el.setAttribute("data-reveal", opts.kind || "up");
    if (el.dataset.revealBound) return;
    el.dataset.revealBound = "1";
    if (opts.step) el.setAttribute("data-reveal-step", String(opts.step));
    var r = el.getBoundingClientRect();
    if (r.bottom < 0) {
      el.style.setProperty("--d", "0ms");
      el.classList.add("is-in", "is-done");
      return;
    }
    if (r.top < window.innerHeight && r.bottom > 0) {
      reveal(el);
      return;
    }
    io.observe(el);
  }

  function prepareAll(list, opts) {
    Array.prototype.forEach.call(list, function (el) { prepare(el, opts); });
  }

  prepareAll(document.querySelectorAll("[data-reveal]"));
  prepareAll(document.querySelectorAll(".chapter, .route-step, .rep-card, .merch-card, .social-list > li, .partner-row, .rideout-poster, .gear-showcase, .contact-form, .video-featured, .about-faq details"), { step: 70 });
  prepareAll(document.querySelectorAll(".page-banner picture, .group-hero-media, .about-hero picture, .about-copy picture, .gear-strip picture, .gear-split picture"), { kind: "clip", step: 70 });
  prepareAll(document.querySelectorAll(".section-title, .statement-title, .page-title"), { kind: "mask" });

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
  watch("video-grid", ":scope > *", { step: 50 });
  watch("home-videos", ":scope > *", { step: 50 });
  watch("gallery", ".tile", { step: 40 });
  watch("rideout-list", ".rideout-poster, .rideout-card", { step: 60 });

  function revealVisible() {
    document.querySelectorAll("[data-reveal]:not(.is-in)").forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.92 && r.bottom > 24) reveal(el);
    });
  }
  revealVisible();
  window.addEventListener("scroll", revealVisible, { passive: true });
  window.addEventListener("resize", revealVisible);

  document.addEventListener("focusin", function (e) {
    var el = e.target.closest && e.target.closest("[data-reveal]:not(.is-in)");
    if (el) reveal(el);
    var within = e.target.closest && e.target.closest("[data-reveal]");
    if (within) reveal(within);
  });

  var wordmark = document.querySelector(".footer-wordmark");
  if (wordmark) {
    new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) wordmark.classList.add("is-in");
    }, { threshold: 0.2 }).observe(wordmark);
  }

  var route = document.querySelector("[data-route]");
  if (route) {
    var photos = route.querySelectorAll("[data-route-photo]");
    var steps = route.querySelectorAll("[data-route-step]");
    var line = route.querySelector(".route-line");
    function setStep(i) {
      photos.forEach(function (img) {
        img.classList.toggle("is-active", img.getAttribute("data-route-photo") === String(i));
      });
      steps.forEach(function (step) {
        step.classList.toggle("is-active", step.getAttribute("data-route-step") === String(i));
      });
    }
    if (line) {
      new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          line.classList.add("is-drawn");
          route.classList.add("is-inview");
        }
      }, { threshold: 0.3 }).observe(route);
    }
    if (steps.length) {
      var stepIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) setStep(entry.target.getAttribute("data-route-step"));
        });
      }, { rootMargin: "-35% 0px -35% 0px", threshold: 0.1 });
      Array.prototype.forEach.call(steps, function (step) { stepIo.observe(step); });
    }
  }

  if (reduce && reduce.addEventListener) {
    reduce.addEventListener("change", function (ev) {
      if (ev.matches) {
        root.classList.remove("motion");
        io.disconnect();
      }
    });
  }

  window.addEventListener("load", function () {
    window.setTimeout(function () {
      var vh = window.innerHeight;
      document.querySelectorAll("[data-reveal]:not(.is-in)").forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < vh && r.bottom > 0) reveal(el);
      });
    }, 2500);
  });
})();
