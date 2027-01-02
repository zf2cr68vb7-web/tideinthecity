/* Recent Videos page and homepage latest uploads from data/videos.json. */
(function () {
  "use strict";

  var grid = document.getElementById("video-grid");
  var home = document.getElementById("home-videos");
  var featured = document.getElementById("video-featured");
  if (!grid && !home) return;
  var updatedEl = document.getElementById("video-updated");
  var filters = document.querySelectorAll(".filter-btn[data-filter]");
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

  function videoUrl(v) {
    var short = v.type === "short";
    return /^https:\/\/www\.youtube\.com\//.test(v.url || "") ? v.url
      : (short ? "https://www.youtube.com/shorts/" : "https://www.youtube.com/watch?v=") + v.id;
  }

  function card(v) {
    var short = v.type === "short";
    var id = esc(v.id);
    var thumb = short
      ? "https://i.ytimg.com/vi/" + id + "/oar2.jpg"
      : "https://i.ytimg.com/vi/" + id + "/mqdefault.jpg";
    var fallback = "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg";
    return '<a class="video-card ' + (short ? "is-short" : "is-video") + '" href="' + esc(videoUrl(v)) + '" target="_blank" rel="noopener noreferrer" data-goatcounter-click="out-youtube" data-goatcounter-title="YouTube">' +
      '<span class="video-thumb"><img src="' + thumb + '" data-fallback="' + fallback + '" alt="' + esc(v.title) + '" loading="lazy" decoding="async" width="' + (short ? 1080 : 480) + '" height="' + (short ? 1920 : 360) + '">' +
      '<span class="video-play" aria-hidden="true"><span><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span></span>' +
      '<span class="video-kind">' + (short ? "Short" : "Video") + "</span></span>" +
      '<span class="video-info"><span class="video-title">' + esc(v.title) + "</span>" +
      '<span class="video-date">' + esc(formatDate(v.published)) + "</span></span></a>";
  }

  function bindFallbacks(root) {
    root.querySelectorAll("img[data-fallback]").forEach(function (img) {
      img.addEventListener("error", function () {
        if (img.src !== img.dataset.fallback) img.src = img.dataset.fallback;
        img.classList.add("thumb-fallback");
      });
    });
  }

  function renderFeatured() {
    if (!featured || !videos.length) return;
    var v = videos[0];
    var short = v.type === "short";
    var thumb = short
      ? "https://i.ytimg.com/vi/" + esc(v.id) + "/oar2.jpg"
      : "https://i.ytimg.com/vi/" + esc(v.id) + "/mqdefault.jpg";
    featured.innerHTML = '<a class="video-featured' + (short ? " is-short" : "") + '" href="' + esc(videoUrl(v)) + '" target="_blank" rel="noopener noreferrer" data-goatcounter-click="out-youtube" data-goatcounter-title="YouTube">' +
      '<img src="' + thumb + '" alt="' + esc(v.title) + '" width="' + (short ? 720 : 480) + '" height="' + (short ? 1280 : 270) + '">'
      "<div><p class=\"eyebrow\">Newest upload</p><h2>" + esc(v.title) + "</h2><p class=\"video-date\">" + esc(formatDate(v.published)) + "</p></div></a>";
  }

  function render() {
    if (!grid) return;
    var list = videos.filter(function (v) { return current === "all" || v.type === current; });
    if (!list.length) {
      grid.innerHTML = '<p class="video-fallback">No ' + (current === "short" ? "Shorts" : "videos") + ' here yet. Check back soon.</p>';
      return;
    }
    grid.innerHTML = list.map(card).join("");
    bindFallbacks(grid);
    if (window.goatcounter && window.goatcounter.bind_events) window.goatcounter.bind_events();
  }

  function renderHome() {
    if (!home) return;
    home.innerHTML = videos.slice(0, 4).map(card).join("");
    bindFallbacks(home);
    if (window.goatcounter && window.goatcounter.bind_events) window.goatcounter.bind_events();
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
    renderFeatured();
    if (featured && window.goatcounter && window.goatcounter.bind_events) window.goatcounter.bind_events();
    render();
    renderHome();
  }).catch(function () {
    var hasGrid = grid && grid.querySelector(".video-card, .video-fallback a");
    var hasHome = home && home.querySelector(".video-card, .video-fallback a");
    var fallback = '<p class="video-fallback">The video list could not load right now. <a href="https://www.youtube.com/@TideInTheCity/videos" target="_blank" rel="noopener noreferrer" data-goatcounter-click="out-youtube" data-goatcounter-title="YouTube">Watch the latest videos on YouTube</a>.</p>';
    if (grid && !hasGrid) grid.innerHTML = fallback;
    if (home && !hasHome) home.innerHTML = fallback;
    if (window.goatcounter && window.goatcounter.bind_events) window.goatcounter.bind_events();
  });
})();
