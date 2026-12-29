const loadingState = document.getElementById("loadingState");
const errorState = document.getElementById("errorState");
const reportRoot = document.getElementById("reportRoot");
const verdictBadge = document.getElementById("verdictBadge");
const metaTime = document.getElementById("metaTime");
const targetTitle = document.getElementById("targetTitle");
const metricsLine = document.getElementById("metricsLine");
const scoreRing = document.getElementById("scoreRing");
const scoreLabel = document.getElementById("scoreLabel");
const summaryStrip = document.getElementById("summaryStrip");
const funnelSection = document.getElementById("funnelSection");
const funnelList = document.getElementById("funnelList");
const socialSection = document.getElementById("socialSection");
const socialGrid = document.getElementById("socialGrid");
const actionsPerformedBox = document.getElementById("actionsPerformedBox");
const notTestedList = document.getElementById("notTestedList");
const desktopImg = document.getElementById("desktopImg");
const mobileImg = document.getElementById("mobileImg");
const desktopShotWrap = document.getElementById("desktopShotWrap");
const mobileShotWrap = document.getElementById("mobileShotWrap");
const annotationLegend = document.getElementById("annotationLegend");
const filterBar = document.getElementById("filterBar");
const issuesList = document.getElementById("issuesList");
const copyAllPromptBtn = document.getElementById("copyAllPromptBtn");
const copyLinkBtn = document.getElementById("copyLinkBtn");
const lightbox = document.getElementById("lightbox");
const lightboxBody = document.getElementById("lightboxBody");

let currentReport = null;
let selectedTool = "cursor";
let selectedFilter = "all";
let shotMode = "annotated";

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function openLightbox(src, alt) {
  if (!src) return;
  lightboxBody.innerHTML = "";
  const img = document.createElement("img");
  img.className = "lightbox-img";
  img.src = src;
  img.alt = alt || "Zoomed screenshot";
  lightboxBody.appendChild(img);
  lightbox.classList.remove("hidden");
}

function closeLightbox() {
  lightbox.classList.add("hidden");
  lightboxBody.innerHTML = "";
}

lightbox.addEventListener("click", closeLightbox);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !lightbox.classList.contains("hidden")) closeLightbox();
});

function updateScreenshots() {
  if (!currentReport) return;
  const s = currentReport.screenshots || {};
  const dSrc = shotMode === "annotated" && s.desktopAnnotated ? s.desktopAnnotated : s.desktop;
  const mSrc = shotMode === "annotated" && s.mobileAnnotated ? s.mobileAnnotated : s.mobile;
  if (dSrc) desktopImg.src = dSrc;
  if (mSrc) mobileImg.src = mSrc;

  document.querySelectorAll("#shotModeTabs .tab-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.shotMode === shotMode);
  });

  const legend = currentReport.annotationLegend || [];
  if (shotMode === "annotated" && legend.length) {
    annotationLegend.innerHTML = legend
      .map((item) => `<span class="legend-chip"><strong>#${item.badge}</strong> ${esc(item.title)} <em>(${esc(item.viewport)})</em></span>`)
      .join("");
    annotationLegend.classList.remove("hidden");
  } else {
    annotationLegend.classList.add("hidden");
  }
}

function renderIssues() {
  const issues = currentReport.issues || [];
  const filtered = selectedFilter === "all"
    ? issues
    : issues.filter((i) => String(i.severity).toLowerCase() === selectedFilter);

  if (!filtered.length) {
    issuesList.innerHTML = '<div class="card" style="text-align:center; color:var(--text-muted); padding:28px;">No findings match this filter.</div>';
    return;
  }

  issuesList.innerHTML = filtered
    .map((issue, idx) => {
      const sev = String(issue.severity || "medium").toLowerCase();
      const ev = issue.evidence || {};
      const evParts = [];
      if (ev.selector) evParts.push(`Selector: <code>${esc(ev.selector)}</code>`);
      if (ev.status != null) evParts.push(`HTTP ${esc(ev.status)}`);
      if (ev.viewport) evParts.push(`Viewport: ${esc(ev.viewport)}`);
      if (ev.url) evParts.push(`URL: <code>${esc(ev.url)}</code>`);
      if (ev.detail) evParts.push(esc(ev.detail));
      const prompts = issue.prompts || {};
      const promptText = prompts[selectedTool] || prompts.cursor || "";

      return `<article class="card issue-card">
        <div class="issue-head">
          <span class="badge badge-${esc(sev)}">${esc(sev).toUpperCase()}</span>
          <span class="badge badge-neutral">${esc(issue.category)}</span>
        </div>
        <h3 class="issue-title">${esc(issue.title)}</h3>
        <p class="issue-impact">${esc(issue.impact)}</p>
        ${evParts.length ? `<div class="issue-evidence">${evParts.join(" · ")}</div>` : ""}
        <div class="prompt-box">
          <div class="prompt-head">
            <span>IDE Fix Packet (${esc(selectedTool.replace("_", " ").toUpperCase())})</span>
            <button class="btn btn-secondary btn-sm copy-issue-btn" type="button" data-idx="${idx}">Copy Fix Prompt</button>
          </div>
          <pre class="prompt-pre">${esc(promptText)}</pre>
        </div>
      </article>`;
    })
    .join("");

  issuesList.querySelectorAll(".copy-issue-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const issue = filtered[Number(btn.dataset.idx)];
      const text = issue?.prompts?.[selectedTool] || issue?.prompts?.cursor || "";
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = "Copied!";
        setTimeout(() => (btn.textContent = "Copy Fix Prompt"), 1600);
      } catch {}
    });
  });
}

function renderReport(report) {
  currentReport = report;
  loadingState.classList.add("hidden");
  reportRoot.classList.remove("hidden");

  targetTitle.textContent = report.targetUrl;
  metaTime.textContent = report.scannedAt ? new Date(report.scannedAt).toLocaleString() : "";
  scoreRing.textContent = String(report.score ?? 0);
  scoreLabel.textContent = `${report.score ?? 0} / 100`;
  verdictBadge.textContent = report.verdict || "Review";
  verdictBadge.className = "badge " + (report.score >= 85 ? "badge-pass" : report.score >= 60 ? "badge-medium" : "badge-critical");

  const m = report.metrics || {};
  metricsLine.textContent = `Links checked: ${m.linksChecked ?? 0} · Buttons clicked: ${m.buttonsTested ?? 0} · Forms tested: ${m.formsTested ?? 0} · Funnel hops: ${m.funnelHops ?? 0} · Duration: ${((report.durationMs || 0) / 1000).toFixed(1)}s`;

  const sc = report.severityCounts || { critical: 0, high: 0, medium: 0, low: 0 };
  summaryStrip.innerHTML = `
    <div class="summary-cell"><span>Critical</span><strong>${sc.critical}</strong></div>
    <div class="summary-cell"><span>High</span><strong>${sc.high}</strong></div>
    <div class="summary-cell"><span>Medium</span><strong>${sc.medium}</strong></div>
    <div class="summary-cell"><span>Low</span><strong>${sc.low}</strong></div>
  `;

  if (report.funnelSteps?.length) {
    funnelList.innerHTML = report.funnelSteps
      .map((s) => `<div class="funnel-step ${s.ok ? "ok" : "fail"}">
        <div class="funnel-hop">Hop ${s.hop}</div>
        <div class="funnel-main"><strong>${esc(s.label)}</strong><div class="funnel-url">${esc(s.toUrl)}</div></div>
        <span class="badge ${s.ok ? "badge-pass" : "badge-critical"}">${s.ok ? "OK" : "FAIL"} · ${esc(s.note || ("HTTP " + s.status))}</span>
      </div>`)
      .join("");
    funnelSection.classList.remove("hidden");
  }

  updateScreenshots();

  if (report.socialPreview) {
    const sp = report.socialPreview;
    const title = sp.ogTitle || sp.title || "(Missing title)";
    const desc = sp.ogDescription || sp.description || "(Missing meta description)";
    const imgHtml = sp.ogImage && sp.ogImageOk
      ? `<img class="social-card-img" src="${esc(sp.ogImage)}" alt="Open Graph preview" />`
      : `<div class="social-card-missing">No valid og:image (${sp.ogImageStatus ? "HTTP " + sp.ogImageStatus : "missing"})</div>`;
    socialGrid.innerHTML = `
      <div class="social-card"><div class="social-card-label">X / Twitter Card</div>${imgHtml}<div class="social-card-body"><div class="social-domain">${esc(sp.hostname)}</div><div class="social-title">${esc(title)}</div><div class="social-desc">${esc(desc)}</div></div></div>
      <div class="social-card"><div class="social-card-label">LinkedIn Share Preview</div>${imgHtml}<div class="social-card-body"><div class="social-title">${esc(title)}</div><div class="social-domain">${esc(sp.hostname)}</div></div></div>
      <div class="social-card"><div class="social-card-label">Slack Unfurl Preview</div><div class="slack-accent"><div class="social-domain">${esc(sp.hostname)} · Favicon ${sp.faviconOk ? "OK" : "Missing/404"}</div><div class="social-title">${esc(title)}</div><div class="social-desc">${esc(desc)}</div></div></div>
    `;
    socialSection.classList.remove("hidden");
  }

  const act = report.actionsPerformed || {};
  actionsPerformedBox.innerHTML = `
    <div class="audit-row"><span>Buttons clicked (${(act.buttonsClicked || []).length}):</span> <strong>${esc((act.buttonsClicked || []).map((b) => `${b.label} (${b.outcome})`).join(", ") || "None on landing page")}</strong></div>
    <div class="audit-row"><span>Routes visited (${(act.routesVisited || []).length}):</span> <strong>${esc((act.routesVisited || []).join(", ") || report.targetUrl)}</strong></div>
    <div class="audit-row"><span>Mobile CTA hit-tests (${(act.mobileTaps || []).length}):</span> <strong>${esc((act.mobileTaps || []).map((t) => `${t.label} (${t.result})`).join(", ") || "390×844 layout & hit-test audit")}</strong></div>
    <div class="audit-row"><span>Forms tested (${(act.formsTested || []).length}):</span> <strong>${esc((act.formsTested || []).map((f) => `${f.selector} (${f.outcome})`).join(", ") || "None")}</strong></div>
  `;
  notTestedList.innerHTML = (report.whatWasNotTested || []).map((item) => `<li>${esc(item)}</li>`).join("");

  const counts = { all: (report.issues || []).length, critical: sc.critical, high: sc.high, medium: sc.medium, low: sc.low };
  filterBar.innerHTML = Object.entries(counts)
    .map(([k, v]) => `<button class="filter-btn ${selectedFilter === k ? "active" : ""}" type="button" data-filter="${k}">${k.toUpperCase()} (${v})</button>`)
    .join("");
  filterBar.querySelectorAll(".filter-btn").forEach((b) => {
    b.addEventListener("click", () => {
      selectedFilter = b.dataset.filter;
      filterBar.querySelectorAll(".filter-btn").forEach((x) => x.classList.toggle("active", x === b));
      renderIssues();
    });
  });

  renderIssues();
}

desktopShotWrap.addEventListener("click", () => openLightbox(desktopImg.src, "Desktop screenshot"));
mobileShotWrap.addEventListener("click", () => openLightbox(mobileImg.src, "Mobile screenshot"));
document.querySelectorAll("#shotModeTabs .tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    shotMode = btn.dataset.shotMode;
    updateScreenshots();
  });
});
document.querySelectorAll("#toolTabs .tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    selectedTool = btn.dataset.tool;
    document.querySelectorAll("#toolTabs .tab-btn").forEach((b) => b.classList.toggle("active", b === btn));
    renderIssues();
  });
});
copyLinkBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(window.location.href);
    copyLinkBtn.textContent = "Copied!";
    setTimeout(() => (copyLinkBtn.textContent = "Copy Sample Link"), 1600);
  } catch {}
});
copyAllPromptBtn.addEventListener("click", async () => {
  const text = currentReport?.bundledPrompts?.[selectedTool] || currentReport?.bundledPrompts?.cursor || "";
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    copyAllPromptBtn.textContent = "Copied Fix-All!";
    setTimeout(() => (copyAllPromptBtn.textContent = "Copy Fix-All Prompt"), 1600);
  } catch {}
});

(async () => {
  try {
    const res = await fetch("./demo/report.json");
    if (!res.ok) throw new Error("Failed to load sample report.");
    renderReport(await res.json());
  } catch {
    loadingState.classList.add("hidden");
    errorState.textContent = "Could not load the sample QA report.";
    errorState.classList.remove("hidden");
  }
})();
