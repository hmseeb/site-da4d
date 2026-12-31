(function () {
  "use strict";

  var form = document.getElementById("estimate-form");
  if (!form) return;

  var statusEl = document.getElementById("form-status");
  var submitBtn = form.querySelector('button[type="submit"]');
  var originalLabel = submitBtn ? submitBtn.textContent : "Get an estimate";

  function setStatus(message, kind) {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.className = "form-status" + (kind ? " is-" + kind : "");
  }

  function sendStatus(kind) {
    if (kind === "success") {
      setStatus("Thanks, your message was sent.", "success");
    } else if (kind === "error") {
      setStatus("Your message did not send. Please check your details and try again.", "error");
    } else {
      setStatus(
        "We could not confirm your message was sent — it may have been saved. Please send it again in a moment.",
        "warn"
      );
    }
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (typeof form.checkValidity === "function" && !form.checkValidity()) {
      if (typeof form.reportValidity === "function") form.reportValidity();
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending…";
    }
    setStatus("Sending your request…", "");

    var data = new FormData(form);
    data.set("_page", window.location.href);

    fetch(form.action, {
      method: "POST",
      body: data,
      headers: { Accept: "application/json" }
    })
      .then(function (response) {
        return response.text().then(function (text) {
          var json = null;
          try {
            json = JSON.parse(text);
          } catch (err) {
            json = null;
          }
          if (response.ok && json && json.ok === true) {
            sendStatus("success");
          } else if (json && json.ok === false) {
            sendStatus("error");
          } else {
            sendStatus("unknown");
          }
        });
      })
      .catch(function () {
        sendStatus("unknown");
      })
      .then(function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalLabel;
        }
      });
  });
})();
