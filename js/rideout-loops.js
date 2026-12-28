/* Muted rideout loops: play in view, pause offscreen, honor reduced motion. */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  var videos = document.querySelectorAll("video.group-loop");
  if (!videos.length) return;

  function reduced() {
    return !!(reduce && reduce.matches);
  }

  function setButton(video, playing) {
    var frame = video.closest(".loop-frame") || video.parentNode;
    var btn = frame && frame.querySelector(".loop-toggle");
    if (!btn) return;
    btn.hidden = reduced();
    btn.setAttribute("aria-pressed", playing ? "false" : "true");
    btn.textContent = playing ? "Pause" : "Play";
  }

  function pauseVideo(video) {
    video.pause();
    video.removeAttribute("autoplay");
    setButton(video, false);
  }

  function playVideo(video) {
    if (reduced() || video.getAttribute("data-user-paused") === "true") {
      pauseVideo(video);
      return;
    }
    video.muted = true;
    var play = video.play();
    if (play && play.then) {
      play.then(function () { setButton(video, true); }).catch(function () { setButton(video, false); });
    } else {
      setButton(video, !video.paused);
    }
  }

  function syncButton(video) {
    setButton(video, !video.paused && !video.ended);
  }

  for (var i = 0; i < videos.length; i++) {
    (function (video) {
      video.muted = true;
      video.setAttribute("playsinline", "");
      video.removeAttribute("autoplay");
      if (video.preload !== "none") video.preload = "none";

      var frame = video.closest(".loop-frame");
      if (!frame) {
        frame = document.createElement("div");
        frame.className = "loop-frame";
        video.parentNode.insertBefore(frame, video);
        frame.appendChild(video);
      }
      var btn = frame.querySelector(".loop-toggle");
      if (!btn) {
        btn = document.createElement("button");
        btn.type = "button";
        btn.className = "loop-toggle";
        frame.appendChild(btn);
      }
      btn.addEventListener("click", function () {
        if (video.paused) {
          video.removeAttribute("data-user-paused");
          playVideo(video);
        } else {
          video.setAttribute("data-user-paused", "true");
          pauseVideo(video);
        }
      });
      video.addEventListener("play", function () { syncButton(video); });
      video.addEventListener("pause", function () { syncButton(video); });
      pauseVideo(video);
    })(videos[i]);
  }

  function applyMotion() {
    for (var i = 0; i < videos.length; i++) {
      if (reduced()) pauseVideo(videos[i]);
      else if (videos[i].getAttribute("data-inview") === "true") playVideo(videos[i]);
      else pauseVideo(videos[i]);
    }
  }

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        var video = entries[i].target;
        video.setAttribute("data-inview", entries[i].isIntersecting ? "true" : "false");
        if (entries[i].isIntersecting) playVideo(video);
        else pauseVideo(video);
      }
    }, { threshold: 0.35 });
    for (var j = 0; j < videos.length; j++) io.observe(videos[j]);
  } else {
    for (var k = 0; k < videos.length; k++) {
      videos[k].setAttribute("data-inview", "true");
      playVideo(videos[k]);
    }
  }

  if (reduce && reduce.addEventListener) reduce.addEventListener("change", applyMotion);
  else if (reduce && reduce.addListener) reduce.addListener(applyMotion);
})();
