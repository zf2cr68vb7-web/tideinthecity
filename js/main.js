// Shared helpers: year, mobile menu, scroll progress, marquee pause, footer egg.
(function () {
  var y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());

  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-menu");
  var main = document.getElementById("main");
  var footer = document.querySelector(".site-footer");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");

  function setOpen(open) {
    if (!header || !toggle) return;
    header.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Close menu" : "Menu");
    document.documentElement.classList.toggle("nav-locked", open);
    if (main) main.inert = open;
    if (footer) footer.inert = open;
    if (!open) toggle.focus();
  }

  if (toggle && nav && header) {
    toggle.addEventListener("click", function () {
      setOpen(!header.classList.contains("is-open"));
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && header.classList.contains("is-open")) {
        setOpen(false);
      }
    });
  }

  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
    var bar = header.querySelector(".scroll-progress span");
    if (!bar || CSS.supports && CSS.supports("animation-timeline: scroll()")) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    bar.style.transform = "scaleX(" + p + ")";
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  var marquee = document.querySelector("[data-marquee]");
  if (marquee) {
    var pauseBtn = marquee.querySelector(".marquee-pause");
    var paused = false;
    function setPaused(next) {
      paused = next;
      marquee.classList.toggle("is-paused", paused);
      if (pauseBtn) {
        pauseBtn.setAttribute("aria-pressed", paused ? "true" : "false");
        pauseBtn.textContent = paused ? "Play" : "Pause";
      }
    }
    if (pauseBtn) {
      pauseBtn.addEventListener("click", function () { setPaused(!paused); });
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        marquee.classList.toggle("is-paused", paused || !entries[0].isIntersecting);
      }, { threshold: 0.1 }).observe(marquee);
    }
    if (reduce && reduce.matches) setPaused(true);
  }

  var egg = document.querySelector(".tide-egg");
  var badge = document.querySelector(".footer-badge");
  var taps = 0;
  var typed = "";
  function fireEgg() {
    if (!egg || (reduce && reduce.matches)) return;
    egg.classList.remove("is-on");
    void egg.offsetWidth;
    egg.classList.add("is-on");
  }
  if (badge) {
    badge.addEventListener("click", function () {
      taps += 1;
      if (taps >= 5) { taps = 0; fireEgg(); }
    });
  }
  document.addEventListener("keydown", function (e) {
    if (!e.key || e.key.length !== 1) return;
    typed = (typed + e.key.toLowerCase()).slice(-8);
    if (typed === "ridesafe") { typed = ""; fireEgg(); }
  });
})();
