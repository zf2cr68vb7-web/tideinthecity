/* Pause muted rideout loops when the visitor prefers reduced motion. */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");

  function sync() {
    var videos = document.querySelectorAll("video.group-loop");
    for (var i = 0; i < videos.length; i++) {
      var v = videos[i];
      v.muted = true;
      if (reduce && reduce.matches) {
        v.pause();
        v.removeAttribute("autoplay");
      } else {
        var play = v.play();
        if (play && play.catch) play.catch(function () {});
      }
    }
  }

  sync();
  if (reduce && reduce.addEventListener) reduce.addEventListener("change", sync);
  else if (reduce && reduce.addListener) reduce.addListener(sync);
})();
