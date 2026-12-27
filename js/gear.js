/* Gear page tabs and TIDE discount copy button. */
(function () {
  "use strict";
  var tabs = document.querySelectorAll(".gear-tab");
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
    });
  });

  var copyBtn = document.querySelector("[data-copy]");
  var status = document.getElementById("copy-status");
  if (!copyBtn) return;
  copyBtn.addEventListener("click", function () {
    var code = copyBtn.getAttribute("data-copy") || "TIDE";
    function done() {
      copyBtn.classList.add("is-copied");
      copyBtn.textContent = "Copied";
      if (status) status.textContent = "Discount code TIDE copied.";
      window.setTimeout(function () {
        copyBtn.classList.remove("is-copied");
        copyBtn.textContent = "Copy code";
      }, 1800);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(done).catch(function () {
        window.prompt("Copy this code:", code);
      });
    } else {
      window.prompt("Copy this code:", code);
    }
  });
})();
