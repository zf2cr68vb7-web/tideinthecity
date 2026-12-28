# TideInTheCity

Static site for [tideinthecity.com](https://tideinthecity.com). GitHub Pages serves these files directly. No build step.

## Announce a rideout

`rideouts.html` reads `data/rideouts.json`. The Jasion Kago series and rideout page is `kago-rideout.html` (`https://tideinthecity.com/kago-rideout.html`). Edit the `kago` object in `data/rideouts.json` to change series copy, episode links, rideout times, or the map/photo paths.

- Leave `"upcoming": []` to keep the **Coming Soon** poster.
- To announce Rideout #3, copy the object from `"example"` into `"upcoming"`:

```json
"upcoming": [
  {
    "title": "Rideout #3",
    "date": "First Snow Day",
    "time": "Meet-up time goes here",
    "location": "Bethany Lake Park",
    "details": "All PEVs welcome. Ride safe, wear a helmet, and follow local laws.",
    "link": ""
  }
]
```

Save the file and the poster updates on the next page load. Delete any field you do not need.

## Videos

`data/videos.json` is refreshed automatically by `.github/workflows/update-videos.yml`. Do not edit that file by hand.

## Cache

CSS and JS links use `?v=20261227f`, `?v=20261227g`, `?v=20261228a`, or `?v=20261228b`. Bump that query string when you ship a visual change so GitHub Pages does not mix old and new assets.

## Rideout gallery

`rideouts.html` reads `data/gallery.json`. Group rideout stills live in `assets/img/photo-group-*` and `assets/img/group-*` with 800w and 1600w WebP files. Muted loops include `assets/video/loop-group-street-pack.mp4`, `assets/video/loop-group-red-bridge.mp4`, and `assets/video/loop-group-icloud-park.mp4`. `kago-rideout.html` reuses those group files in the Ride with us section, plus `assets/img/group-field-meetup-*` and the story art in `assets/kago/story-*`.
