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

  /* ---------- Upcoming rideouts ---------- */
  var list = document.getElementById("rideout-list");
  if (list) {
    loadJSON("data/rideouts.json").then(function (data) {
      var items = Array.isArray(data.upcoming) ? data.upcoming : [];
      if (!items.length) return; // keep the "coming soon" message from the HTML
      list.innerHTML = '<div class="rideout-cards">' + items.map(function (r) {
        var meta = "";
        if (r.date) meta += "<li><strong>Date:</strong>" + esc(r.date) + "</li>";
        if (r.time) meta += "<li><strong>Time:</strong>" + esc(r.time) + "</li>";
        if (r.location) meta += "<li><strong>Meet-up:</strong>" + esc(r.location) + "</li>";
        var link = r.link ? '<p><a href="' + esc(r.link) + '" target="_blank" rel="noopener noreferrer">More info</a></p>' : "";
        return '<article class="rideout-card"><h3>' + esc(r.title || "Rideout") + "</h3>" +
          (meta ? '<ul class="rideout-meta">' + meta + "</ul>" : "") +
          (r.details ? "<p>" + esc(r.details) + "</p>" : "") + link + "</article>";
      }).join("") + "</div>";
    }).catch(function () { /* keep the HTML fallback */ });
  }

  /* ---------- Gallery ---------- */
  var gallery = document.getElementById("gallery");
  var dialog = document.getElementById("lightbox");
  var stage = document.getElementById("lb-stage");
  var caption = document.getElementById("lb-caption");
  var items = [];
  var current = -1;

  var playIcon = '<span class="play" aria-hidden="true"><span><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span></span>';
  var clipBadge = '<span class="badge"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>Clip</span>';

  function isLandscape(it) { return Number(it.width) > Number(it.height); }

  function renderGallery() {
    gallery.innerHTML = items.map(function (it, i) {
      var land = isLandscape(it) ? " landscape" : "";
      var label = (it.type === "video" ? "Play clip: " : "Open photo: ") + (it.alt || it.caption || "");
      var pic;
      if (it.type === "video") {
        pic = '<picture>' + (it.posterWebp ? '<source srcset="' + esc(it.posterWebp) + '" type="image/webp">' : "") +
          '<img src="' + esc(it.poster) + '" alt="" width="' + esc(it.width) + '" height="' + esc(it.height) + '" loading="lazy" decoding="async"></picture>' +
          playIcon + clipBadge;
      } else {
        pic = '<picture>' + (it.thumb || it.webp ? '<source srcset="' + esc(it.thumb || it.webp) + '" type="image/webp">' : "") +
          '<img src="' + esc(it.src) + '" alt="" width="' + esc(it.width) + '" height="' + esc(it.height) + '" loading="lazy" decoding="async"></picture>';
      }
      return '<button type="button" class="tile ' + esc(it.type) + land + '" data-index="' + i + '" aria-label="' + esc(label) + '">' + pic + "</button>";
    }).join("");
  }

  function show(i) {
    if (!items.length) return;
    current = (i + items.length) % items.length;
    var it = items[current];
    stopVideo();
    if (it.type === "video") {
      // Muted with controls so it can autoplay on phones; the controls include a sound button.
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
      if (p && p.catch) p.catch(function () { /* controls let the viewer press play */ });
    } else {
      stage.innerHTML = '<picture>' + (it.webp ? '<source srcset="' + esc(it.webp) + '" type="image/webp">' : "") +
        '<img src="' + esc(it.src) + '" alt="' + esc(it.alt || "") + '"></picture>';
    }
    caption.textContent = it.caption || "";
    stage.classList.toggle("has-video", it.type === "video");
    dialog.classList.toggle("single", items.length < 2);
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
    dialog.querySelector(".lb-prev").addEventListener("click", function () { show(current - 1); });
    dialog.querySelector(".lb-next").addEventListener("click", function () { show(current + 1); });
    dialog.addEventListener("cancel", function (e) { e.preventDefault(); close(); }); // Esc key
    dialog.addEventListener("click", function (e) { if (e.target === dialog) close(); });
    dialog.addEventListener("keydown", function (e) {
      if (e.target && e.target.tagName === "VIDEO") return;
      if (e.key === "ArrowLeft") show(current - 1);
      if (e.key === "ArrowRight") show(current + 1);
    });
    // Swipe left/right on phones
    var x0 = null;
    dialog.addEventListener("touchstart", function (e) { x0 = e.changedTouches[0].clientX; }, { passive: true });
    dialog.addEventListener("touchend", function (e) {
      if (x0 == null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 60 && !(e.target && e.target.tagName === "VIDEO")) show(current + (dx < 0 ? 1 : -1));
      x0 = null;
    }, { passive: true });
  }
})();
