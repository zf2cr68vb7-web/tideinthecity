/* Gear page tabs, photo swap, and discount copy buttons. */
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
    helmet: { eyebrow: "Lumos Ultra", title: "The helmet", credit: "" },
    lights: { eyebrow: "UNTRXR", title: "Night visibility", credit: "" },
    parts: { eyebrow: "Maintebike", title: "Parts & maintenance", credit: "" }
  };

  function trackEvent(path, title) {
    if (window.goatcounter && window.goatcounter.count) {
      window.goatcounter.count({ path: path, title: title, event: true });
    }
  }

  var tabEvents = {
    bike: { path: "gear-tab-bike", title: "Gear tab bike" },
    helmet: { path: "gear-tab-helmet", title: "Gear tab helmet" },
    lights: { path: "gear-tab-night-visibility", title: "Gear tab night visibility" },
    parts: { path: "gear-tab-parts", title: "Gear tab parts" }
  };

  function copyEvent(btn) {
    if (btn.closest("#panel-bike")) return { path: "gear-copy-code-tst", title: "Copy TST code" };
    if (btn.closest("#panel-helmet")) return { path: "gear-copy-code-lumos", title: "Copy Lumos code" };
    var card = btn.closest(".gear-card");
    var heading = card && card.querySelector("h3") ? card.querySelector("h3").textContent : "";
    var brand = heading.toLowerCase().replace(/[^a-z0-9]+/g, "");
    if (brand.indexOf("lumos") === 0) brand = "lumos";
    if (!brand) return null;
    return { path: "gear-copy-code-" + brand, title: "Copy " + heading.replace(/\s+Ultra$/i, "") + " code" };
  }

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
    if (scrollTab !== false && tabEvents[key]) trackEvent(tabEvents[key].path, tabEvents[key].title);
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

  var status = document.getElementById("copy-status");
  var copyButtons = document.querySelectorAll("[data-copy], [data-code-b64]");

  function decodeCode(btn) {
    var hidden = btn.getAttribute("data-code-b64");
    if (hidden) {
      try { return window.atob(hidden); } catch (e) { return ""; }
    }
    return btn.getAttribute("data-copy") || "";
  }

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.contentEditable = "true";
    ta.readOnly = false;
    ta.style.position = "fixed";
    ta.style.top = "0";
    ta.style.left = "0";
    ta.style.width = "1px";
    ta.style.height = "1px";
    ta.style.padding = "0";
    ta.style.border = "0";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    if (ta.setSelectionRange) ta.setSelectionRange(0, text.length);
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok ? Promise.resolve() : Promise.reject(new Error("copy failed"));
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () {
        return fallbackCopy(text);
      });
    }
    return fallbackCopy(text);
  }

  Array.prototype.forEach.call(copyButtons, function (copyBtn) {
    var idleLabel = copyBtn.textContent;
    copyBtn.addEventListener("click", function () {
      var ev = copyEvent(copyBtn);
      if (ev) trackEvent(ev.path, ev.title);
      var code = decodeCode(copyBtn);
      if (!code) return;
      var hidden = copyBtn.hasAttribute("data-code-b64");
      function done() {
        copyBtn.classList.add("is-copied");
        copyBtn.textContent = "Copied!";
        if (status) status.textContent = hidden ? "Discount code copied." : ("Discount code " + code + " copied.");
        window.setTimeout(function () {
          copyBtn.classList.remove("is-copied");
          copyBtn.textContent = idleLabel;
        }, 2000);
      }
      copyText(code).then(done).catch(function () {
        if (!hidden) window.prompt("Copy this code:", code);
      });
    });
  });
})();
