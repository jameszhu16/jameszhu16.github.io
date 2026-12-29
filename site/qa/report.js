const CATEGORY_LABELS = {
  dead_button: "Dead Button",
  broken_link: "Broken Link",
  console_error: "Console / Runtime Error",
  form_failure: "Form Failure",
  mobile_overflow: "Mobile Overflow",
  unauth_admin: "Exposed Admin Route"
};

let currentReport = null;
let activeTool = "cursor";
let activeFilter = "all";

const loadingState = document.getElementById("loadingState");
const errorState = document.getElementById("errorState");
const reportContent = document.getElementById("reportContent");
const scoreNum = document.getElementById("scoreNum");
const scoreRing = document.getElementById("scoreRing");
const verdictBadge = document.getElementById("verdictBadge");
const scannedAtLabel = document.getElementById("scannedAtLabel");
const targetUrlHeading = document.getElementById("targetUrlHeading");
const scanStatsLine = document.getElementById("scanStatsLine");
const severityStrip = document.getElementById("severityStrip");
const desktopImg = document.getElementById("desktopImg");
const mobileImg = document.getElementById("mobileImg");
const desktopShotWrap = document.getElementById("desktopShotWrap");
const mobileShotWrap = document.getElementById("mobileShotWrap");
const filterBar = document.getElementById("filterBar");
const issuesList = document.getElementById("issuesList");
const copyAllFixesBtn = document.getElementById("copyAllFixesBtn");
const copyShareBtn = document.getElementById("copyShareBtn");
const exportJsonBtn = document.getElementById("exportJsonBtn");
const exportMdBtn = document.getElementById("exportMdBtn");
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function severityBadgeClass(sev) {
  if (sev === "Critical") return "badge-critical";
  if (sev === "High") return "badge-high";
  if (sev === "Medium") return "badge-medium";
  return "badge-low";
}

function verdictBadgeClass(verdict) {
  if (verdict === "Ready to Launch") return "badge-ready";
  if (verdict === "Blocked") return "badge-blocked";
  return "badge-fix";
}

async function copyText(text, btn, defaultLabel) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  }
  const orig = defaultLabel || btn.textContent;
  btn.textContent = "Copied!";
  setTimeout(() => {
    btn.textContent = orig;
  }, 1600);
}

function formatEvidence(ev = {}) {
  const lines = [];
  if (ev.url) lines.push(`URL: ${ev.url}`);
  if (ev.status != null) lines.push(`HTTP Status: ${ev.status}`);
  if (ev.selector) lines.push(`Selector: ${ev.selector}`);
  if (ev.buttonText) lines.push(`Button Text: "${ev.buttonText}"`);
  if (ev.linkText) lines.push(`Link Text: "${ev.linkText}"`);
  if (ev.viewport) lines.push(`Viewport: ${ev.viewport}`);
  if (ev.overflowPx != null) {
    lines.push(`Overflow: +${ev.overflowPx}px (scrollWidth ${ev.scrollWidth}px vs ${ev.viewportWidth}px)`);
  }
  if (ev.offendingElements?.length) {
    lines.push(
      "Offending Elements: " +
        ev.offendingElements.map((o) => `${o.selector} (${o.width}px, +${o.overflowPx}px)`).join(" | ")
    );
  }
  if (ev.errorMessage) lines.push(`Error: ${ev.errorMessage}`);
  if (ev.detail) lines.push(`Detail: ${ev.detail}`);
  return lines.join("\n");
}

function renderFilters() {
  const issues = currentReport.issues || [];
  const countsByCat = {};
  for (const iss of issues) {
    countsByCat[iss.category] = (countsByCat[iss.category] || 0) + 1;
  }

  const pills = [{ key: "all", label: `All (${issues.length})` }];
  for (const [cat, label] of Object.entries(CATEGORY_LABELS)) {
    if (countsByCat[cat]) {
      pills.push({ key: cat, label: `${label} (${countsByCat[cat]})` });
    }
  }

  filterBar.innerHTML = pills
    .map(
      (p) =>
        `<button class="filter-pill ${activeFilter === p.key ? "active" : ""}" type="button" data-filter="${p.key}">${escapeHtml(p.label)}</button>`
    )
    .join("");

  filterBar.querySelectorAll(".filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.getAttribute("data-filter");
      renderFilters();
      renderIssues();
    });
  });
}

function renderIssues() {
  const issues = (currentReport.issues || []).filter(
    (iss) => activeFilter === "all" || iss.category === activeFilter
  );

  if (issues.length === 0) {
    issuesList.innerHTML = `
      <div class="card" style="text-align:center; padding:32px;">
        <span class="badge badge-ready" style="margin-bottom:10px;">Clean Pass</span>
        <h3 style="margin:6px 0;">No launch-blocking issues found</h3>
        <p style="margin:0; color:var(--text-muted); font-size:14px;">
          Desktop (1440×900) and Mobile (390×844) checks completed cleanly with zero detected issues in this view.
        </p>
      </div>
    `;
    return;
  }

  const toolLabel = activeTool === "cursor" ? "Cursor" : activeTool === "lovable" ? "Lovable" : "v0 / Bolt";

  issuesList.innerHTML = issues
    .map((iss, idx) => {
      const catLabel = CATEGORY_LABELS[iss.category] || iss.category;
      const promptText = iss.prompts?.[activeTool] || iss.prompts?.cursor || "";
      return `
        <article class="issue-card" data-category="${escapeHtml(iss.category)}" data-severity="${escapeHtml(iss.severity)}">
          <div class="issue-top">
            <div style="flex:1 1 480px;">
              <div class="issue-badges">
                <span class="badge ${severityBadgeClass(iss.severity)}">${escapeHtml(iss.severity)}</span>
                <span class="badge badge-neutral">${escapeHtml(catLabel)}</span>
              </div>
              <h3 class="issue-title">${escapeHtml(iss.title)}</h3>
              <p class="issue-impact">${escapeHtml(iss.impact)}</p>
            </div>
            <button class="btn btn-secondary btn-sm copy-issue-btn" type="button" data-idx="${idx}">
              Copy ${toolLabel} Fix Prompt
            </button>
          </div>
          <div class="evidence-box">${escapeHtml(formatEvidence(iss.evidence))}</div>
          <details class="prompt-details">
            <summary>Preview ${toolLabel} fix prompt</summary>
            <pre class="prompt-pre">${escapeHtml(promptText)}</pre>
          </details>
        </article>
      `;
    })
    .join("");

  issuesList.querySelectorAll(".copy-issue-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-idx"));
      const iss = issues[idx];
      const promptText = iss?.prompts?.[activeTool] || iss?.prompts?.cursor || "";
      copyText(promptText, btn, btn.textContent);
    });
  });
}

function renderReport(report) {
  currentReport = report;
  document.getElementById("demoNotice").classList.toggle("hidden", !report.isDemo);
  document.title = `${report.verdict} (${report.score}/100) — Launch Click-Through QA`;

  scoreNum.textContent = String(report.score);
  if (report.score >= 85) scoreRing.style.borderColor = "var(--green)";
  else if (report.score >= 50) scoreRing.style.borderColor = "var(--amber)";
  else scoreRing.style.borderColor = "var(--red)";

  verdictBadge.textContent = report.verdict;
  verdictBadge.className = `badge ${verdictBadgeClass(report.verdict)}`;
  scannedAtLabel.textContent = `Scanned ${new Date(report.scannedAt).toLocaleString()} (${(report.durationMs / 1000).toFixed(1)}s)`;
  targetUrlHeading.textContent = report.targetUrl;

  const st = report.stats || {};
  scanStatsLine.textContent = `Checked ${st.linksChecked || 0} links · ${st.buttonsClicked || 0} buttons clicked · ${st.formsProbed || 0} form(s) probed · ${st.adminRoutesProbed || 0} admin routes probed`;

  const c = report.severityCounts || {};
  severityStrip.innerHTML = `
    <span class="badge badge-critical">${c.Critical || 0} Critical</span>
    <span class="badge badge-high">${c.High || 0} High</span>
    <span class="badge badge-medium">${c.Medium || 0} Medium</span>
    <span class="badge badge-low">${c.Low || 0} Low</span>
  `;

  desktopImg.src = report.screenshots.desktop;
  mobileImg.src = report.screenshots.mobile;
  exportMdBtn.href = "./demo/report.md";
  exportMdBtn.download = "launch-qa-demo-fixture.md";

  renderFilters();
  renderIssues();

  loadingState.classList.add("hidden");
  reportContent.classList.remove("hidden");
}

document.querySelectorAll("#toolTabs .tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeTool = btn.getAttribute("data-tool");
    document.querySelectorAll("#toolTabs .tab-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderIssues();
  });
});

copyAllFixesBtn.addEventListener("click", () => {
  if (!currentReport) return;
  const text = currentReport.bundledPrompts?.[activeTool] || currentReport.bundledPrompts?.cursor || "";
  copyText(text, copyAllFixesBtn, "Copy All Fixes Prompt");
});

copyShareBtn.addEventListener("click", () => {
  copyText(window.location.href, copyShareBtn, "Copy Share Link");
});

exportJsonBtn.addEventListener("click", () => {
  if (!currentReport) return;
  const blob = new Blob([JSON.stringify(currentReport, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `launch-qa-${currentReport.id}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

function openLightbox(src) {
  lightboxImg.src = src;
  lightbox.classList.remove("hidden");
}
desktopShotWrap.addEventListener("click", () => openLightbox(desktopImg.src));
mobileShotWrap.addEventListener("click", () => openLightbox(mobileImg.src));
lightbox.addEventListener("click", () => lightbox.classList.add("hidden"));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") lightbox.classList.add("hidden");
});

async function init() {
  try {
    const res = await fetch("./demo/report.json");
    if (!res.ok) throw new Error("Report not found.");
    const report = await res.json();
    renderReport(report);
  } catch (err) {
    loadingState.classList.add("hidden");
    errorState.textContent = err.message || "Could not load report.";
    errorState.classList.remove("hidden");
  }
}

init();
