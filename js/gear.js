/* Gear page tabs, photo swap, and TIDE discount copy button. */
(function () {
  "use strict";

  var tablist = document.querySelector(".gear-tabs");
  var tabs = tablist ? Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]')) : [];
  var eyebrow = document.getElementById("gear-eyebrow");
  var title = document.getElementById("gear-heading");
  var photos = document.querySelectorAll("[data-gear-photo]");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  var credit = document.getElementById("gear-photo-credit");
  var meta = {
    bike: { eyebrow: "TST R002", title: "The ride", credit: "" },
    lights: { eyebrow: "UNTRXR", title: "Night visibility", credit: "Photo: Erik Mclean / Pexels" },
    parts: { eyebrow: "Maintebike", title: "Parts & maintenance", credit: "Photo: Thomas K / Pexels" }
  };

  function activate(tab, focus, scrollTab) {
    if (!tab) return;
    var key = tab.getAttribute("data-gear");
    tabs.forEach(function (item) {
      var on = item === tab;
      item.setAttribute("aria-selected", on ? "true" : "false");
      item.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(item.getAttribute("aria-controls"));
      if (!panel) return;
      panel.hidden = !on;
      panel.classList.toggle("is-active", on);
    });
    Array.prototype.forEach.call(photos, function (photo) {
      var on = photo.getAttribute("data-gear-photo") === key;
      photo.classList.toggle("is-active", on);
      photo.setAttribute("aria-hidden", on ? "false" : "true");
    });
    if (meta[key]) {
      if (eyebrow) eyebrow.textContent = meta[key].eyebrow;
      if (title) title.textContent = meta[key].title;
      if (credit) credit.textContent = meta[key].credit;
    }
    if (scrollTab !== false && tab.scrollIntoView) tab.scrollIntoView({ inline: "nearest", block: "nearest" });
    if (focus) tab.focus();
  }

  if (tablist && tabs.length) {
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () { activate(tab, false); });
    });
    tablist.addEventListener("keydown", function (e) {
      var index = tabs.indexOf(document.activeElement);
      if (index < 0) return;
      var next = index;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (index + 1) % tabs.length;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (index - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = tabs.length - 1;
      else return;
      e.preventDefault();
      activate(tabs[next], true);
    });
    if (reduce && reduce.matches) {
      document.documentElement.classList.add("gear-reduce");
    }
    var selected = tabs.filter(function (tab) { return tab.getAttribute("aria-selected") === "true"; })[0] || tabs[0];
    activate(selected, false, false);
  }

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
