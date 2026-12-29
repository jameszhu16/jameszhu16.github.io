(() => {
  const $ = (id) => document.getElementById(id);
  const scanForm = $("scanForm");
  const urlInput = $("urlInput");
  const scanBtn = $("scanBtn");
  const authorizedInput = $("authorizedInput");
  const permissionMessage = $("permissionMessage");
  const errorBanner = $("errorBanner");
  const notice = $("earlyAccessNotice");

  function updatePermissionUi(invalid = false) {
    const ok = authorizedInput.checked;
    permissionMessage.textContent = ok
      ? ""
      : "Please confirm that you own or have permission to scan this URL before starting.";
    permissionMessage.classList.toggle("invalid", !ok && invalid);
    authorizedInput.setAttribute("aria-invalid", String(!ok && invalid));
    scanBtn.disabled = !ok;
  }

  authorizedInput.addEventListener("change", () => updatePermissionUi());

  const checkoutUrls = {
    pack: "https://buy.stripe.com/5kQ00jcGn0224wQ2xV33W01",
    pro: "https://buy.stripe.com/8x27sLfSz4ii4wQ1tR33W02",
  };
  document.querySelectorAll("[data-checkout]").forEach((btn) => {
    const plan = btn.getAttribute("data-checkout");
    if (plan === "pack" || plan === "pro") {
      btn.addEventListener("click", () => {
        window.location.assign(checkoutUrls[plan]);
      });
    }
  });

  const checkout = new URLSearchParams(window.location.search).get("checkout");
  if (checkout === "pack_success" || checkout === "pro_success") {
    $("checkoutSuccessTitle").textContent = checkout === "pack_success"
      ? "Thank you for purchasing the Launch Pack (10 scans)!"
      : "Thank you for subscribing to Pro!";
    $("checkoutSuccess").classList.remove("hidden");
  }

  scanForm.addEventListener("submit", (e) => {
    e.preventDefault();
    errorBanner.classList.add("hidden");
    notice.classList.add("hidden");

    if (!authorizedInput.checked) {
      updatePermissionUi(true);
      authorizedInput.focus();
      return;
    }
    if (!urlInput.value.trim()) {
      errorBanner.textContent = "Please paste a public URL to scan (e.g. https://myapp.vercel.app).";
      errorBanner.classList.remove("hidden");
      urlInput.focus();
      return;
    }

    notice.classList.remove("hidden");
    notice.focus({ preventScroll: true });
    notice.scrollIntoView({ block: "nearest", behavior: "smooth" });
  });

  updatePermissionUi();
})();
