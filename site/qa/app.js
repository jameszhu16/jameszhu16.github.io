(() => {
  const $ = (id) => document.getElementById(id);
  const scanForm = $("scanForm");
  const urlInput = $("urlInput");
  const scanBtn = $("scanBtn");
  const authorizedInput = $("authorizedInput");
  const permissionMessage = $("permissionMessage");
  const errorBanner = $("errorBanner");
  const notice = $("earlyAccessNotice");
  const checkoutModal = $("checkoutModal");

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

  function openCheckoutModal(title) {
    $("modalTitle").textContent = title || "Early access";
    $("modalBody").innerHTML = 'Early access checkout coming soon — contact <a href="mailto:jamesz111666@gmail.com" style="color:var(--accent);">jamesz111666@gmail.com</a>';
    checkoutModal.classList.remove("hidden");
  }
  function closeCheckoutModal() {
    checkoutModal.classList.add("hidden");
  }

  $("closeModalBtn").addEventListener("click", closeCheckoutModal);
  $("dismissModalBtn").addEventListener("click", closeCheckoutModal);
  checkoutModal.addEventListener("click", (e) => {
    if (e.target === checkoutModal) closeCheckoutModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeCheckoutModal();
  });
  document.querySelectorAll("[data-plan]").forEach((btn) => {
    btn.addEventListener("click", () => openCheckoutModal(btn.getAttribute("data-plan")));
  });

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
