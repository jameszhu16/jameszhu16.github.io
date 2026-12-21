(function () {
  var form = document.getElementById("audit-form");
  if (!form) return;

  var emailInput = document.getElementById("email");
  var urlInput = document.getElementById("store-url");
  var platformInput = document.getElementById("platform");
  var confirmPanel = document.getElementById("confirm-panel");
  var detailsEl = document.getElementById("request-details");
  var copyBtn = document.getElementById("copy-details");
  var copyStatus = document.getElementById("copy-status");
  var mailtoLink = document.getElementById("confirm-mailto");
  var CONTACT = "jamesz111666@gmail.com";
  var SUBJECT = "Storefix Free 1-Page Store Audit Request";

  function setError(input, errorId, message) {
    var errorEl = document.getElementById(errorId);
    if (message) {
      input.setAttribute("aria-invalid", "true");
      errorEl.textContent = message;
      errorEl.hidden = false;
    } else {
      input.removeAttribute("aria-invalid");
      errorEl.textContent = "";
      errorEl.hidden = true;
    }
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function normalizeUrl(value) {
    var trimmed = value.trim();
    if (!trimmed) return "";
    if (!/^https?:\/\//i.test(trimmed)) {
      trimmed = "https://" + trimmed;
    }
    try {
      var parsed = new URL(trimmed);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
      if (!parsed.hostname || parsed.hostname.indexOf(".") === -1) return "";
      return parsed.href.replace(/\/$/, "");
    } catch (err) {
      return "";
    }
  }

  function buildDetails(email, storeUrl, platform) {
    return [
      "Storefix Free 1-Page Store Audit Request",
      "",
      "Work/contact email: " + email,
      "Store website URL: " + storeUrl,
      "Store platform: " + platform
    ].join("\n");
  }

  function buildMailto(details) {
    return (
      "mailto:" +
      CONTACT +
      "?subject=" +
      encodeURIComponent(SUBJECT) +
      "&body=" +
      encodeURIComponent(details)
    );
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var email = emailInput.value.trim();
    var rawUrl = urlInput.value.trim();
    var platform = platformInput.value;
    var storeUrl = normalizeUrl(rawUrl);
    var firstInvalid = null;

    if (!email) {
      setError(emailInput, "email-error", "Enter a work or contact email.");
      firstInvalid = firstInvalid || emailInput;
    } else if (!isValidEmail(email)) {
      setError(emailInput, "email-error", "Enter a valid email address.");
      firstInvalid = firstInvalid || emailInput;
    } else {
      setError(emailInput, "email-error", "");
    }

    if (!rawUrl) {
      setError(urlInput, "url-error", "Enter the store website URL.");
      firstInvalid = firstInvalid || urlInput;
    } else if (!storeUrl) {
      setError(urlInput, "url-error", "Enter a valid store website URL.");
      firstInvalid = firstInvalid || urlInput;
    } else {
      setError(urlInput, "url-error", "");
    }

    if (!platform) {
      setError(platformInput, "platform-error", "Select the store platform.");
      firstInvalid = firstInvalid || platformInput;
    } else {
      setError(platformInput, "platform-error", "");
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    var details = buildDetails(email, storeUrl, platform);
    var mailto = buildMailto(details);

    detailsEl.textContent = details;
    mailtoLink.setAttribute("href", mailto);
    confirmPanel.hidden = false;
    copyStatus.textContent = "";
    confirmPanel.focus();

    window.location.href = mailto;
  });

  copyBtn.addEventListener("click", function () {
    var text = detailsEl.textContent;
    function showCopied() {
      copyStatus.textContent = "Request details copied.";
      copyStatus.scrollIntoView({ block: "nearest" });
    }
    function showCopyFailed() {
      copyStatus.textContent = "Copy failed. Select the details and copy them manually.";
      copyStatus.scrollIntoView({ block: "nearest" });
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showCopied).catch(showCopyFailed);
    } else {
      showCopyFailed();
    }
  });
})();
