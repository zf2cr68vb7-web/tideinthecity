/* Contact page: sends the form to Web3Forms, which emails the submission to Tide. */
(function () {
  "use strict";

  var form = document.getElementById("contact-form");
  if (!form) return;

  if (new URLSearchParams(location.search).get("ad") === "site") {
    var siteAds = document.getElementById("cf-site-ads");
    if (siteAds) siteAds.checked = true;
  }
  var status = document.getElementById("cf-status");
  var button = document.getElementById("cf-submit");
  var PLACEHOLDER = "YOUR_ACCESS_KEY_HERE";

  function keyMissing() {
    var k = form.querySelector('[name="access_key"]');
    return !k || !k.value || k.value === PLACEHOLDER;
  }

  function setStatus(msg, kind) {
    status.className = "form-status" + (kind ? " " + kind : "");
    if (kind === "success") {
      status.innerHTML = '<svg class="form-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17.5 19 7.5"/></svg><span></span>';
      status.querySelector("span").textContent = msg;
    } else {
      status.textContent = msg;
    }
  }

  function valid() {
    var ok = true;
    ["cf-name", "cf-email", "cf-message"].forEach(function (id) {
      var el = document.getElementById(id);
      var bad = !el.value.trim() || (el.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()));
      el.setAttribute("aria-invalid", bad ? "true" : "false");
      if (bad && ok) el.focus();
      if (bad) ok = false;
    });
    return ok;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!valid()) {
      setStatus("Please fill in your name, a valid email and a message.", "error");
      return;
    }
    if (keyMissing()) {
      setStatus("Sorry, the contact form isn't set up yet. Please try again later or reach out on social media.", "error");
      return;
    }
    button.disabled = true;
    setStatus("Sending...", "");
    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = v; });
    fetch(form.action, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(data)
    }).then(function (r) {
      return r.json().then(function (j) { return { ok: r.ok, body: j }; });
    }).then(function (res) {
      if (res.ok && res.body && res.body.success) {
        form.reset();
        setStatus("Thanks! Your message was sent. I'll reply by email.", "success");
      } else {
        throw new Error((res.body && res.body.message) || "Send failed");
      }
    }).catch(function () {
      setStatus("Sorry, your message couldn't be sent. Please try again in a moment.", "error");
    }).then(function () {
      button.disabled = false;
    });
  });
})();
