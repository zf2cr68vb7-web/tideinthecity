/* Home-page toast.
 *
 * Edit TIDE_TOAST below to change the message, link, or storage key.
 * Set enabled to false to turn the toast off without removing this file.
 * Dismissal is remembered in localStorage under storageKey. Bump that key
 * (for example tide-toast-lumos-2027-02) when a new campaign should show again.
 */
(function () {
  "use strict";

  var TIDE_TOAST = {
    enabled: true,
    storageKey: "tide-toast-lumos-2027-01",
    delayMs: 600,
    marker: "Gifted by Lumos",
    text: "New: Lumos Ultra smart helmet. Use code TIDE at ridelumos.com",
    ctaLabel: "Check it out",
    ctaHref: "https://ridelumos.com"
  };

  if (!TIDE_TOAST.enabled) return;

  function stored() {
    try { return window.localStorage.getItem(TIDE_TOAST.storageKey) === "1"; }
    catch (e) { return false; }
  }

  function remember() {
    try { window.localStorage.setItem(TIDE_TOAST.storageKey, "1"); }
    catch (e) {}
  }

  if (stored()) return;

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  var toast = null;
  var hideTimer = 0;

  function dismiss() {
    if (!toast) return;
    remember();
    toast.classList.remove("is-visible");
    toast.setAttribute("aria-hidden", "true");
    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(function () {
      if (toast && toast.parentNode) toast.parentNode.removeChild(toast);
      toast = null;
    }, reduce && reduce.matches ? 0 : 350);
  }

  function show() {
    if (stored() || toast) return;
    toast = document.createElement("aside");
    toast.className = "tide-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    toast.innerHTML =
      '<div class="tide-toast-copy">' +
        '<p class="tide-toast-marker"></p>' +
        '<p class="tide-toast-text"></p>' +
        '<a class="tide-toast-cta" target="_blank" rel="sponsored noopener"></a>' +
      "</div>" +
      '<button class="tide-toast-close" type="button" aria-label="Dismiss"><span aria-hidden="true">×</span></button>';
    toast.querySelector(".tide-toast-marker").textContent = TIDE_TOAST.marker;
    toast.querySelector(".tide-toast-text").textContent = TIDE_TOAST.text;
    var cta = toast.querySelector(".tide-toast-cta");
    cta.href = TIDE_TOAST.ctaHref;
    cta.textContent = TIDE_TOAST.ctaLabel;
    cta.setAttribute("data-goatcounter-click", "home-toast-lumos-cta");
    cta.setAttribute("data-goatcounter-title", "Home toast Lumos CTA");
    toast.querySelector(".tide-toast-close").addEventListener("click", function () {
      if (window.goatcounter && window.goatcounter.count) {
        window.goatcounter.count({ path: "home-toast-lumos-dismiss", title: "Home toast Lumos dismiss", event: true });
      }
      dismiss();
    });
    cta.addEventListener("click", function () { remember(); dismiss(); });
    document.body.appendChild(toast);
    if (window.goatcounter && window.goatcounter.bind_events) window.goatcounter.bind_events();
    window.requestAnimationFrame(function () {
      if (toast) toast.classList.add("is-visible");
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && toast) dismiss();
  });

  window.setTimeout(show, TIDE_TOAST.delayMs);
})();
