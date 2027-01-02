// Shared helpers: year, mobile menu, scroll progress, marquee pause, footer egg.
(function () {
  document.documentElement.classList.add("js");
  var y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());

  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-menu");
  var main = document.getElementById("main");
  var footer = document.querySelector(".site-footer");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  var socialsRoot = null;
  var socialsBtn = null;
  var socialsMenu = null;

  function socialIcon(name) {
    var paths = {
      tiktok: "M14.5 3c.4 2.4 1.8 4.1 4.2 4.4v2.5c-1.5 0-2.9-.5-4.1-1.3v6.2c0 3.3-2.6 5.7-5.8 5.7S3 18.1 3 14.8 5.6 9.1 8.8 9.1c.3 0 .6 0 .9.1v2.7c-.3-.1-.6-.1-.9-.1-1.7 0-3.1 1.4-3.1 3.1s1.4 3.1 3.1 3.1 3.2-1.3 3.2-3.2V3h2.5z",
      youtube: "M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 5 12 5 12 5s-6 0-7.7.3A2.7 2.7 0 0 0 2.4 7.2 28 28 0 0 0 2 12a28 28 0 0 0 .4 4.8 2.7 2.7 0 0 0 1.9 1.9C6 19 12 19 12 19s6 0 7.7-.3a2.7 2.7 0 0 0 1.9-1.9A28 28 0 0 0 22 12a28 28 0 0 0-.4-4.8zM10 15.2V8.8L15.5 12 10 15.2z",
      instagram: "M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3H8zm9.2 1.3a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2zM12 8.2A3.8 3.8 0 1 1 8.2 12 3.8 3.8 0 0 1 12 8.2zm0 2A1.8 1.8 0 1 0 13.8 12 1.8 1.8 0 0 0 12 10.2z",
      facebook: "M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h2.6l.4-3H13v-2c0-.6.4-1 1-1z",
      x: "M6.2 4.5 12 10.3l5.8-5.8 1.7 1.7L13.7 12l5.8 5.8-1.7 1.7L12 13.7l-5.8 5.8-1.7-1.7L10.3 12 4.5 6.2z",
      kick: "M4 4h5v6.2L13.8 4H20l-6.4 8L20 20h-6.2L9 13.6V20H4V4z",
      twitch: "M5 3h16v11.2L16.2 19H12l-2.4 2.4H7V19H5V3zm2 2v12h2.2v2.2L11.4 17H15l3-3V5H7zm4 3h2v5h-2V8zm5 0h2v5h-2V8z",
      discord: "M8.4 7.2A12 12 0 0 1 12 6.6a12 12 0 0 1 3.6.6l.4.8A10 10 0 0 0 12 7.4a10 10 0 0 0-4 .6l.4-.8zM7.2 16.8c-1.8-.2-3.2-1-4.2-2.2.8-3.4 2.2-6.2 4.2-8.2A13 13 0 0 1 12 5.4a13 13 0 0 1 4.8 1c2 2 3.4 4.8 4.2 8.2-1 1.2-2.4 2-4.2 2.2l-.8-1.3a8 8 0 0 1-2 .4 8 8 0 0 1-2-.4l-.8 1.3zM9.4 13.2a1.3 1.3 0 1 0 0-2.6 1.3 1.3 0 0 0 0 2.6zm5.2 0a1.3 1.3 0 1 0 0-2.6 1.3 1.3 0 0 0 0 2.6z",
      tip: "M12 3l2.2 4.6 5 .7-3.6 3.5.9 5.1L12 14.8 7.5 17l.9-5.1L4.8 8.3l5-.7L12 3z",
      socials: "M7 7.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5zm10 0a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5zM7 21.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5zm8.2-3.3-5.1-2.7.9-1.7 5.1 2.7-.9 1.7zm.9-8.7-5.1 2.7-.9-1.7 5.1-2.7.9 1.7z"
    };
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (paths[name] || paths.tip) + '"></path></svg>';
  }

  function setSocials(open) {
    if (!socialsBtn || !socialsMenu) return;
    socialsBtn.setAttribute("aria-expanded", open ? "true" : "false");
    socialsMenu.hidden = !open;
    if (open && socialsMenu.querySelector("a")) socialsMenu.querySelector("a").focus();
    if (!open && document.activeElement && socialsMenu.contains(document.activeElement)) socialsBtn.focus();
  }

  function mountSocials() {
    var inner = document.querySelector(".header-inner");
    var brand = inner && inner.querySelector(".brand");
    if (!inner || !brand || inner.querySelector(".header-socials")) return;
    var start = document.createElement("div");
    start.className = "header-start";
    brand.parentNode.insertBefore(start, brand);
    start.appendChild(brand);
    socialsRoot = document.createElement("div");
    socialsRoot.className = "header-socials";
    socialsRoot.innerHTML =
      '<button class="socials-toggle" type="button" aria-expanded="false" aria-controls="header-socials-menu" aria-haspopup="true" aria-label="Socials">' +
      socialIcon("socials") + "<span>Socials</span></button>" +
      '<div class="socials-menu" id="header-socials-menu" hidden>' +
      '<a href="https://www.tiktok.com/@tideinthecity" target="_blank" rel="noopener noreferrer" data-goatcounter-click="out-tiktok" data-goatcounter-title="TikTok">' + socialIcon("tiktok") + "TikTok</a>" +
      '<a href="https://www.youtube.com/@TideInTheCity" target="_blank" rel="noopener noreferrer" data-goatcounter-click="out-youtube" data-goatcounter-title="YouTube">' + socialIcon("youtube") + "YouTube</a>" +
      '<a href="https://www.instagram.com/tideinthecity/" target="_blank" rel="noopener noreferrer" data-goatcounter-click="out-instagram" data-goatcounter-title="Instagram">' + socialIcon("instagram") + "Instagram</a>" +
      '<a href="https://www.facebook.com/1282443738291692" target="_blank" rel="noopener noreferrer" data-goatcounter-click="out-facebook" data-goatcounter-title="Facebook">' + socialIcon("facebook") + "Facebook</a>" +
      '<a href="https://x.com/tideinthecityOR" target="_blank" rel="noopener noreferrer" data-goatcounter-click="out-x" data-goatcounter-title="X">' + socialIcon("x") + "X</a>" +
      '<a href="https://kick.com/tideinthecity" target="_blank" rel="noopener noreferrer" data-goatcounter-click="out-kick" data-goatcounter-title="Kick">' + socialIcon("kick") + "Kick</a>" +
      '<a href="https://www.twitch.tv/tideinthecity" target="_blank" rel="noopener noreferrer" data-goatcounter-click="out-twitch" data-goatcounter-title="Twitch">' + socialIcon("twitch") + "Twitch</a>" +
      '<a href="https://discord.gg/GndEv7JguU" target="_blank" rel="noopener noreferrer" data-goatcounter-click="out-discord" data-goatcounter-title="Discord">' + socialIcon("discord") + "Discord</a>" +
      '<a href="https://streamlabs.com/tideinthecity1/tip" target="_blank" rel="noopener noreferrer" data-goatcounter-click="out-streamlabs" data-goatcounter-title="Streamlabs tip">' + socialIcon("tip") + "Tip</a>" +
      "</div>";
    start.appendChild(socialsRoot);
    if (window.goatcounter && window.goatcounter.bind_events) window.goatcounter.bind_events();
    socialsBtn = socialsRoot.querySelector(".socials-toggle");
    socialsMenu = socialsRoot.querySelector(".socials-menu");
    socialsBtn.addEventListener("click", function () {
      setSocials(socialsMenu.hidden);
    });
    socialsMenu.addEventListener("keydown", function (e) {
      var links = Array.prototype.slice.call(socialsMenu.querySelectorAll("a"));
      var i = links.indexOf(document.activeElement);
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        links[(i + 1) % links.length].focus();
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        links[(i - 1 + links.length) % links.length].focus();
      } else if (e.key === "Home") {
        e.preventDefault();
        links[0].focus();
      } else if (e.key === "End") {
        e.preventDefault();
        links[links.length - 1].focus();
      }
    });
  }
  mountSocials();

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
      setSocials(false);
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

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && socialsMenu && !socialsMenu.hidden) {
      setSocials(false);
    }
  });
  document.addEventListener("click", function (e) {
    if (!socialsRoot || !socialsMenu || socialsMenu.hidden) return;
    if (!socialsRoot.contains(e.target)) setSocials(false);
  });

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
