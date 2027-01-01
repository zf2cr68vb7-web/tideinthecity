# TideInTheCity

Static site for [tideinthecity.com](https://tideinthecity.com). GitHub Pages serves these files directly. No build step.

## Announce a rideout

`rideouts.html` reads `data/rideouts.json`.

- Leave `"upcoming": []` to keep the **Coming Soon** poster.
- To announce Rideout #3, copy the object from `"example"` into `"upcoming"`:

```json
"upcoming": [
  {
    "title": "Rideout #3",
    "date": "First Snow Day",
    "time": "Meet-up time goes here",
    "location": "Meeting spot goes here",
    "details": "All PEVs welcome. Ride safe, wear a helmet, and follow local laws.",
    "link": ""
  }
]
```

Save the file and the poster updates on the next page load. Delete any field you do not need.

## Videos

`data/videos.json` is refreshed automatically by `.github/workflows/update-videos.yml`. That same job also writes the crawlable video titles and links into `videos.html` and the homepage. Do not edit those lists by hand.

## Cache

CSS and JS links use a `?v=` query string (`css/styles.css?v=20270101c`). Bump that query string when you ship a visual change so GitHub Pages does not mix old and new assets.

## Home toast

The homepage toast is configured in `js/toast.js`. Edit the `TIDE_TOAST` object to change the copy or link, set `enabled` to `false` to hide it, and bump `storageKey` when a new campaign should appear again.

## Rideout gallery

`rideouts.html` reads `data/gallery.json`. Group rideout stills live in `assets/img/photo-group-*` and `assets/img/group-*` with 800w and 1600w WebP files. Muted loops include `assets/video/loop-group-street-pack.mp4`, `assets/video/loop-group-red-bridge.mp4`, and `assets/video/loop-group-icloud-park.mp4`.
