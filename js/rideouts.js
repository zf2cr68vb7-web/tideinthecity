/* Rideouts page: loads upcoming rideout info from data/rideouts.json
   and the gallery from data/gallery.json. */
(function () {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function loadJSON(url) {
    return fetch(url, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("Could not load " + url);
      return r.json();
    });
  }

  var list = document.getElementById("rideout-list");
  if (list) {
    loadJSON("data/rideouts.json").then(function (data) {
      var items = Array.isArray(data.upcoming) ? data.upcoming : [];
      if (!items.length) return;
      list.innerHTML = items.map(function (r) {
        var meta = "";
        if (r.date) meta += "<li><strong>When:</strong> " + esc(r.date) + "</li>";
        if (r.time) meta += "<li><strong>Time:</strong> " + esc(r.time) + "</li>";
        if (r.location) meta += "<li><strong>Meet-up:</strong> " + esc(r.location) + "</li>";
        var link = "";
        if (r.link) {
          var href = String(r.link);
          var host = "";
          try { host = new URL(href, location.href).hostname.replace(/^www\./, ""); } catch (e) { host = ""; }
          var click = host ? ' data-goatcounter-click="out-' + esc(host) + '" data-goatcounter-title="Outbound ' + esc(host) + '"' : "";
          link = '<p><a href="' + esc(href) + '" target="_blank" rel="noopener noreferrer"' + click + ">More info</a></p>";
        }
        return '<article class="rideout-poster"><p class="eyebrow">Upcoming rideout</p>' +
          '<h2 class="poster-title">' + esc(r.title || "Rideout") + "</h2>" +
          (meta ? '<ul class="poster-meta">' + meta + "</ul>" : "") +
          (r.details ? '<p class="poster-copy">' + esc(r.details) + "</p>" : "") + link + "</article>";
      }).join("");
      if (window.goatcounter && window.goatcounter.bind_events) window.goatcounter.bind_events();
    }).catch(function () { /* keep the HTML fallback */ });
  }

  var gallery = document.getElementById("gallery");
  var dialog = document.getElementById("lightbox");
  var stage = document.getElementById("lb-stage");
  var caption = document.getElementById("lb-caption");
  var items = [];
  var visible = [];
  var current = -1;
  var filter = "all";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");

  var playIcon = '<span class="play" aria-hidden="true"><span><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span></span>';
  var clipBadge = '<span class="badge"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>Clip</span>';

  function isLandscape(it) { return Number(it.width) > Number(it.height); }

  function renderGallery() {
    visible = items.filter(function (it) { return filter === "all" || it.type === filter; });
    gallery.innerHTML = visible.map(function (it, i) {
      var land = isLandscape(it) ? " landscape" : "";
      var label = (it.type === "video" ? "Play clip: " : "Open photo: ") + (it.alt || it.caption || "");
      var action = it.type === "video" ? "Play" : "View";
      var pic;
      if (it.type === "video") {
        pic = '<picture>' + (it.posterWebp ? '<source srcset="' + esc(it.posterWebp) + '" type="image/webp">' : "") +
          '<img src="' + esc(it.poster) + '" alt="" width="' + esc(it.width) + '" height="' + esc(it.height) + '" loading="lazy" decoding="async"></picture>' +
          playIcon + clipBadge;
      } else {
        var srcset = it.srcset || it.thumb || it.webp || "";
        var sizes = it.srcset ? ' sizes="(max-width: 639px) 46vw, (max-width: 959px) 31vw, 23vw"' : "";
        pic = '<picture>' + (srcset ? '<source srcset="' + esc(srcset) + '"' + sizes + ' type="image/webp">' : "") +
          '<img src="' + esc(it.src) + '" alt="' + esc(it.alt || "") + '" width="' + esc(it.width) + '" height="' + esc(it.height) + '" loading="lazy" decoding="async"></picture>';
      }
      return '<button type="button" class="tile ' + esc(it.type) + land + '" data-index="' + i + '" aria-label="' + esc(label) + '">' + pic +
        '<span class="tile-label" aria-hidden="true">' + action + "</span></button>";
    }).join("");
  }

  function show(i, dir) {
    if (!visible.length) return;
    current = (i + visible.length) % visible.length;
    var it = visible[current];
    stopVideo();
    if (it.type === "video") {
      stage.innerHTML = '<video src="' + esc(it.src) + '" poster="' + esc(it.poster) + '" controls muted playsinline preload="metadata" aria-label="' + esc(it.alt || "Ride clip") + '"></video>' +
        '<button type="button" class="lb-sound" aria-pressed="false">Sound off: tap to unmute</button>';
      var v = stage.querySelector("video");
      v.muted = true;
      var sb = stage.querySelector(".lb-sound");
      sb.addEventListener("click", function () {
        v.muted = !v.muted;
        sb.setAttribute("aria-pressed", String(!v.muted));
        sb.textContent = v.muted ? "Sound off: tap to unmute" : "Sound on: tap to mute";
        if (v.paused) { var q = v.play(); if (q && q.catch) q.catch(function () {}); }
      });
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    } else {
      stage.innerHTML = '<picture>' + (it.webp ? '<source srcset="' + esc(it.webp) + '" type="image/webp">' : "") +
        '<img src="' + esc(it.src) + '" alt="' + esc(it.alt || "") + '"></picture>';
    }
    caption.textContent = it.caption || "";
    stage.classList.toggle("has-video", it.type === "video");
    dialog.classList.toggle("single", visible.length < 2);
    if (!(reduce && reduce.matches) && dir) {
      stage.classList.remove("is-slide-left", "is-slide-right");
      void stage.offsetWidth;
      stage.classList.add(dir > 0 ? "is-slide-left" : "is-slide-right");
    }
  }

  function stopVideo() {
    var v = stage.querySelector("video");
    if (v) { v.pause(); v.removeAttribute("src"); v.load(); }
    stage.innerHTML = "";
  }

  function open(i) {
    show(i);
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    document.body.style.overflow = "hidden";
  }

  function close() {
    stopVideo();
    if (typeof dialog.close === "function" && dialog.open) dialog.close();
    else dialog.removeAttribute("open");
    document.body.style.overflow = "";
    var btn = gallery.querySelector('[data-index="' + current + '"]');
    if (btn) btn.focus();
  }

  document.querySelectorAll("[data-gallery-filter]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      filter = btn.getAttribute("data-gallery-filter");
      document.querySelectorAll("[data-gallery-filter]").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b === btn));
      });
      var apply = function () { renderGallery(); };
      if (document.startViewTransition && !(reduce && reduce.matches)) {
        document.startViewTransition(apply);
      } else {
        apply();
      }
    });
  });

  if (gallery) {
    loadJSON("data/gallery.json").then(function (data) {
      items = Array.isArray(data.items) ? data.items : [];
      renderGallery();
    }).catch(function () {
      gallery.innerHTML = "<p>The gallery could not be loaded. Please refresh the page.</p>";
    });

    gallery.addEventListener("click", function (e) {
      var btn = e.target.closest(".tile");
      if (btn) open(Number(btn.getAttribute("data-index")));
    });
  }

  if (dialog) {
    dialog.querySelector(".lb-close").addEventListener("click", close);
    dialog.querySelector(".lb-prev").addEventListener("click", function () { show(current - 1, -1); });
    dialog.querySelector(".lb-next").addEventListener("click", function () { show(current + 1, 1); });
    dialog.addEventListener("cancel", function (e) { e.preventDefault(); close(); });
    dialog.addEventListener("click", function (e) { if (e.target === dialog) close(); });
    dialog.addEventListener("keydown", function (e) {
      if (e.target && e.target.tagName === "VIDEO") return;
      if (e.key === "ArrowLeft") show(current - 1, -1);
      if (e.key === "ArrowRight") show(current + 1, 1);
    });
    var x0 = null;
    dialog.addEventListener("touchstart", function (e) { x0 = e.changedTouches[0].clientX; }, { passive: true });
    dialog.addEventListener("touchend", function (e) {
      if (x0 == null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 60 && !(e.target && e.target.tagName === "VIDEO")) show(current + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
      x0 = null;
    }, { passive: true });
  }
})();
