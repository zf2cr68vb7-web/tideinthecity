/* Recent Videos page: shows the catalog from data/videos.json.
   That file is refreshed automatically from YouTube by a GitHub Action. */
(function () {
  "use strict";

  var grid = document.getElementById("video-grid");
  if (!grid) return;
  var updatedEl = document.getElementById("video-updated");
  var filters = document.querySelectorAll(".filter-btn");
  var videos = [];
  var current = "all";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function formatDate(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return "";
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  function card(v) {
    var short = v.type === "short";
    var id = esc(v.id);
    // Shorts have a vertical thumbnail (oar2). Regular videos use the 16:9 thumbnail.
    var thumb = short
      ? "https://i.ytimg.com/vi/" + id + "/oar2.jpg"
      : "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg";
    var fallback = "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg";
    var url = /^https:\/\/www\.youtube\.com\//.test(v.url || "") ? v.url
      : (short ? "https://www.youtube.com/shorts/" : "https://www.youtube.com/watch?v=") + v.id;
    return '<a class="video-card ' + (short ? "is-short" : "is-video") + '" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' +
      '<span class="video-thumb"><img src="' + thumb + '" data-fallback="' + fallback + '" alt="" loading="lazy" decoding="async" width="' + (short ? 1080 : 480) + '" height="' + (short ? 1920 : 360) + '">' +
      '<span class="video-play" aria-hidden="true"><span><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span></span>' +
      '<span class="video-kind">' + (short ? "Short" : "Video") + "</span></span>" +
      '<span class="video-info"><span class="video-title">' + esc(v.title) + "</span>" +
      '<span class="video-date">' + esc(formatDate(v.published)) + "</span></span></a>";
  }

  function render() {
    var list = videos.filter(function (v) { return current === "all" || v.type === current; });
    if (!list.length) {
      grid.innerHTML = '<p class="video-fallback">No ' + (current === "short" ? "Shorts" : "videos") + ' here yet. Check back soon.</p>';
      return;
    }
    grid.innerHTML = list.map(card).join("");
    grid.querySelectorAll("img[data-fallback]").forEach(function (img) {
      img.addEventListener("error", function () {
        if (img.src !== img.dataset.fallback) img.src = img.dataset.fallback;
        img.classList.add("thumb-fallback");
      });
    });
  }

  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      current = btn.dataset.filter;
      filters.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
      render();
    });
  });

  fetch("data/videos.json", { cache: "no-cache" }).then(function (r) {
    if (!r.ok) throw new Error("Could not load videos");
    return r.json();
  }).then(function (data) {
    videos = (Array.isArray(data.videos) ? data.videos : []).filter(function (v) {
      return v && /^[A-Za-z0-9_-]{11}$/.test(v.id || "");
    });
    if (!videos.length) throw new Error("Empty list");
    if (updatedEl && data.updated) {
      var u = formatDate(data.updated);
      if (u) updatedEl.textContent = "List updated " + u;
    }
    render();
  }).catch(function () {
    grid.innerHTML = '<p class="video-fallback">The video list could not load right now. <a href="https://www.youtube.com/@TideInTheCity/videos" target="_blank" rel="noopener noreferrer">Watch the latest videos on YouTube</a>.</p>';
  });
})();
