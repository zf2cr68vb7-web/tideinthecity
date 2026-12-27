/* Hydrates Kago series + rideout copy from data/rideouts.json.
   HTML already contains the current public text as a no-JS fallback. */
(function () {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function setText(sel, value) {
    if (value == null) return;
    document.querySelectorAll(sel).forEach(function (el) { el.textContent = value; });
  }

  function setHref(sel, value) {
    if (!value) return;
    document.querySelectorAll(sel).forEach(function (el) { el.setAttribute("href", value); });
  }

  fetch("data/rideouts.json", { cache: "no-cache" }).then(function (r) {
    if (!r.ok) throw new Error("Could not load rideouts.json");
    return r.json();
  }).then(function (data) {
    var kago = data && data.kago;
    if (!kago) return;

    var banner = kago.banner || {};
    setText("[data-kago-banner-kicker]", banner.kicker);
    setText("[data-kago-banner-title]", banner.title);
    setText("[data-kago-banner-meta]", banner.meta);
    setText("[data-kago-banner-cta]", banner.cta);
    setHref("[data-kago-banner]", banner.href);

    var page = kago.page || {};
    if (page.title && document.body.getAttribute("data-page") === "kago") document.title = page.title;
    var desc = document.querySelector('meta[name="description"]');
    if (desc && page.description && document.body.getAttribute("data-page") === "kago") desc.setAttribute("content", page.description);
    var ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle && page.ogTitle) ogTitle.setAttribute("content", page.ogTitle);
    var ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc && page.ogDescription) ogDesc.setAttribute("content", page.ogDescription);

    var series = kago.series || {};
    setText("[data-kago-series-eyebrow]", series.eyebrow);
    setText("[data-kago-series-title]", series.title);
    setText("[data-kago-series-intro]", series.intro);
    setText("[data-kago-series-spec-label]", series.specLabel);
    setText("[data-kago-series-spec]", series.spec);
    if (series.photo) {
      document.querySelectorAll("[data-kago-photo]").forEach(function (img) {
        if (series.photo.src) img.setAttribute("src", series.photo.src);
        if (series.photo.alt) img.setAttribute("alt", series.photo.alt);
      });
    }
    var episodeRoot = document.getElementById("kago-episodes");
    if (episodeRoot && Array.isArray(series.episodes)) {
      episodeRoot.innerHTML = series.episodes.map(function (ep) {
        var live = ep.live ? " is-live" : "";
        var inner = '<p class="eyebrow">' + esc(ep.note || "Coming up") + "</p>" +
          '<h3 class="kago-episode-title">' + esc(ep.title || "") + "</h3>";
        if (ep.link) {
          return '<a class="kago-episode' + live + '" href="' + esc(ep.link) + '">' + inner + "</a>";
        }
        return '<article class="kago-episode' + live + '">' + inner + "</article>";
      }).join("");
    }

    var ride = kago.rideout || {};
    setText("[data-kago-name]", ride.name);
    setText("[data-kago-date]", ride.date);
    setText("[data-kago-meetup]", ride.meetup);
    setText("[data-kago-rollout]", ride.rollout);
    setText("[data-kago-return]", ride.return);
    setText("[data-kago-place]", ride.place);
    setText("[data-kago-route]", ride.route);
    setText("[data-kago-cost]", ride.cost);
    setText("[data-kago-who]", ride.who);
    setText("[data-kago-blurb]", ride.blurb);
    setText("[data-kago-meet]", ride.meet);
    setText("[data-kago-emoto]", ride.emoto);
    setText("[data-kago-filming]", ride.filming);
    setText("[data-kago-charging]", ride.charging);
    setText("[data-kago-bring-note]", ride.bringNote);
    setText("[data-kago-weather-drizzle]", ride.weatherDrizzle);
    setText("[data-kago-bailout]", ride.bailout);
    setHref("[data-kago-discord]", ride.discord);
    setHref("[data-kago-ics]", ride.ics);

    if (ride.map) {
      document.querySelectorAll("[data-kago-map]").forEach(function (img) {
        if (ride.map.src) img.setAttribute("src", ride.map.src);
        if (ride.map.alt) img.setAttribute("alt", ride.map.alt);
      });
    }

    var stops = document.getElementById("kago-stops");
    if (stops && Array.isArray(ride.stops)) {
      stops.innerHTML = ride.stops.map(function (stop) {
        return '<article class="kago-stop"><p class="kago-stop-mile">Mile ' + esc(stop.mile) + "</p>" +
          '<h3 class="kago-stop-name">' + esc(stop.name) + "</h3>" +
          "<p>" + esc(stop.details) + "</p></article>";
      }).join("");
    }

    function fillList(id, items) {
      var el = document.getElementById(id);
      if (!el || !Array.isArray(items)) return;
      el.innerHTML = items.map(function (item) { return "<li>" + esc(item) + "</li>"; }).join("");
    }
    fillList("kago-bring", ride.bring);
    fillList("kago-rules", ride.rules);
  }).catch(function () { /* keep the HTML fallback */ });
})();
