# Launch Click-Through QA Report

- **Target URL:** http://127.0.0.1:40005/
- **Verdict:** Blocked
- **Readiness Score:** 0/100
- **Scanned At:** 2026-12-29T10:01:28.716Z
- **Findings:** 2 Critical · 5 High · 0 Medium · 0 Low

## Issues Found

### 1. [Critical] Form Submission Failure — Form submission failed with HTTP 500

**Impact:** Users trying to submit this form hit a server/API error and their submission is lost.

- URL: http://127.0.0.1:40005/api/submit
- HTTP Status: 500
- Selector: `#waitlist-form`
- Details: POST http://127.0.0.1:40005/api/submit returned HTTP 500 after submitting benign test data.

<details><summary>Copy-paste Cursor Fix Prompt</summary>

```text
Fix this Critical Form Submission Failure found during pre-launch click-through QA on http://127.0.0.1:40005/:

**Issue:** Form submission failed with HTTP 500
**User Impact:** Users trying to submit this form hit a server/API error and their submission is lost.

**Observed Evidence:**
- URL: http://127.0.0.1:40005/api/submit
- HTTP Status: 500
- Selector: `#waitlist-form`
- Details: POST http://127.0.0.1:40005/api/submit returned HTTP 500 after submitting benign test data.

**Instructions:**
1. Search the codebase for the component, route, or API handler matching the selector/URL above.
2. Identify the root cause and apply a minimal, production-safe fix (do not hide errors silently).
3. Verify acceptance criteria: Submitting valid form input returns HTTP 2xx with a clear confirmation state, and invalid/empty input shows clear inline validation without a 500 or uncaught JS error.
```
</details>

### 2. [Critical] Unauthenticated Internal / Admin Route — Internal/admin route /admin is accessible without login

**Impact:** Logged-out visitors can open this internal admin page directly without authentication or role checks.

- URL: http://127.0.0.1:40005/admin
- HTTP Status: 200
- Details: HTTP 200 (distinct from nonexistent-route baseline 404). Page title: "Admin Dashboard — Internal Panel". Matched admin UI indicator: \badmin\s+(panel|dashboard|console|portal|controls|settings|area)\b.

<details><summary>Copy-paste Cursor Fix Prompt</summary>

```text
Fix this Critical Unauthenticated Internal / Admin Route found during pre-launch click-through QA on http://127.0.0.1:40005/:

**Issue:** Internal/admin route /admin is accessible without login
**User Impact:** Logged-out visitors can open this internal admin page directly without authentication or role checks.

**Observed Evidence:**
- URL: http://127.0.0.1:40005/admin
- HTTP Status: 200
- Details: HTTP 200 (distinct from nonexistent-route baseline 404). Page title: "Admin Dashboard — Internal Panel". Matched admin UI indicator: \badmin\s+(panel|dashboard|console|portal|controls|settings|area)\b.

**Instructions:**
1. Search the codebase for the component, route, or API handler matching the selector/URL above.
2. Identify the root cause and apply a minimal, production-safe fix (do not hide errors silently).
3. Verify acceptance criteria: Unauthenticated requests to internal/admin routes and APIs are rejected server-side (HTTP 401/403 or redirect to /login) and never render admin UI or private records without a valid session + role check.
```
</details>

### 3. [High] Console / Runtime Error — Console error during initial page load: Analytics initialization failed: missing API key

**Impact:** JavaScript runtime errors can freeze interactive components, break state updates, or leave users stuck on a blank/broken screen.

- URL: http://127.0.0.1:40005/
- Error: Analytics initialization failed: missing API key
- Details: Captured via console.error during initial page load.

<details><summary>Copy-paste Cursor Fix Prompt</summary>

```text
Fix this High Console / Runtime Error found during pre-launch click-through QA on http://127.0.0.1:40005/:

**Issue:** Console error during initial page load: Analytics initialization failed: missing API key
**User Impact:** JavaScript runtime errors can freeze interactive components, break state updates, or leave users stuck on a blank/broken screen.

**Observed Evidence:**
- URL: http://127.0.0.1:40005/
- Error: Analytics initialization failed: missing API key
- Details: Captured via console.error during initial page load.

**Instructions:**
1. Search the codebase for the component, route, or API handler matching the selector/URL above.
2. Identify the root cause and apply a minimal, production-safe fix (do not hide errors silently).
3. Verify acceptance criteria: Loading and interacting with the page produces zero uncaught exceptions, console.error logs, or failed 4xx/5xx asset/API requests.
```
</details>

### 4. [High] Console / Runtime Error — Uncaught JS error during initial page load: Cannot read properties of null (reading 'mount')

**Impact:** JavaScript runtime errors can freeze interactive components, break state updates, or leave users stuck on a blank/broken screen.

- URL: http://127.0.0.1:40005/
- Error: Cannot read properties of null (reading 'mount') (TypeError: Cannot read properties of null (reading 'mount') |     at http://127.0.0.1:40005/:88:20)
- Details: Captured via pageerror during initial page load.

<details><summary>Copy-paste Cursor Fix Prompt</summary>

```text
Fix this High Console / Runtime Error found during pre-launch click-through QA on http://127.0.0.1:40005/:

**Issue:** Uncaught JS error during initial page load: Cannot read properties of null (reading 'mount')
**User Impact:** JavaScript runtime errors can freeze interactive components, break state updates, or leave users stuck on a blank/broken screen.

**Observed Evidence:**
- URL: http://127.0.0.1:40005/
- Error: Cannot read properties of null (reading 'mount') (TypeError: Cannot read properties of null (reading 'mount') |     at http://127.0.0.1:40005/:88:20)
- Details: Captured via pageerror during initial page load.

**Instructions:**
1. Search the codebase for the component, route, or API handler matching the selector/URL above.
2. Identify the root cause and apply a minimal, production-safe fix (do not hide errors silently).
3. Verify acceptance criteria: Loading and interacting with the page produces zero uncaught exceptions, console.error logs, or failed 4xx/5xx asset/API requests.
```
</details>

### 5. [High] Broken Link — Broken link "Pricing Docs" returns HTTP 404

**Impact:** Users clicking this link hit a dead end instead of the intended page.

- URL: http://127.0.0.1:40005/broken-page
- HTTP Status: 404
- Link Text: "Pricing Docs"
- Details: Same-origin internal link

<details><summary>Copy-paste Cursor Fix Prompt</summary>

```text
Fix this High Broken Link found during pre-launch click-through QA on http://127.0.0.1:40005/:

**Issue:** Broken link "Pricing Docs" returns HTTP 404
**User Impact:** Users clicking this link hit a dead end instead of the intended page.

**Observed Evidence:**
- URL: http://127.0.0.1:40005/broken-page
- HTTP Status: 404
- Link Text: "Pricing Docs"
- Details: Same-origin internal link

**Instructions:**
1. Search the codebase for the component, route, or API handler matching the selector/URL above.
2. Identify the root cause and apply a minimal, production-safe fix (do not hide errors silently).
3. Verify acceptance criteria: The link resolves to a valid HTTP 200 page (or is updated/removed if the route no longer exists) with no 4xx/5xx response.
```
</details>

### 6. [High] Dead Button — Dead button: "Start Free Trial" does nothing when clicked

**Impact:** First-time users clicking this button see zero navigation, zero modal/UI change, and zero network activity — a classic vibe-coded launch breaker.

- URL: http://127.0.0.1:40005/
- Selector: `#dead-cta`
- Button Label: "Start Free Trial"
- Details: No URL change, no DOM/ARIA/modal mutation, no network request, and no input focus change within 350ms.

<details><summary>Copy-paste Cursor Fix Prompt</summary>

```text
Fix this High Dead Button found during pre-launch click-through QA on http://127.0.0.1:40005/:

**Issue:** Dead button: "Start Free Trial" does nothing when clicked
**User Impact:** First-time users clicking this button see zero navigation, zero modal/UI change, and zero network activity — a classic vibe-coded launch breaker.

**Observed Evidence:**
- URL: http://127.0.0.1:40005/
- Selector: `#dead-cta`
- Button Label: "Start Free Trial"
- Details: No URL change, no DOM/ARIA/modal mutation, no network request, and no input focus change within 350ms.

**Instructions:**
1. Search the codebase for the component, route, or API handler matching the selector/URL above.
2. Identify the root cause and apply a minimal, production-safe fix (do not hide errors silently).
3. Verify acceptance criteria: Clicking the button triggers its intended action (navigation, modal/state change, or API request with visible user feedback) and produces zero console errors.
```
</details>

### 7. [High] Mobile Layout Overflow — Mobile horizontal layout overflow (+288px past 390px viewport)

**Impact:** Phone users see a broken side-scrolling layout where content or buttons bleed off the right edge of the screen.

- URL: http://127.0.0.1:40005/
- Selector: `div.wide-promo-banner`
- Viewport: 390x844
- Horizontal Overflow: +288px (scrollWidth 678px vs viewport 390px)
- Offending Elements: div.wide-promo-banner (654px)
- Details: scrollWidth=678px vs innerWidth=390px.

<details><summary>Copy-paste Cursor Fix Prompt</summary>

```text
Fix this High Mobile Layout Overflow found during pre-launch click-through QA on http://127.0.0.1:40005/:

**Issue:** Mobile horizontal layout overflow (+288px past 390px viewport)
**User Impact:** Phone users see a broken side-scrolling layout where content or buttons bleed off the right edge of the screen.

**Observed Evidence:**
- URL: http://127.0.0.1:40005/
- Selector: `div.wide-promo-banner`
- Viewport: 390x844
- Horizontal Overflow: +288px (scrollWidth 678px vs viewport 390px)
- Offending Elements: div.wide-promo-banner (654px)
- Details: scrollWidth=678px vs innerWidth=390px.

**Instructions:**
1. Search the codebase for the component, route, or API handler matching the selector/URL above.
2. Identify the root cause and apply a minimal, production-safe fix (do not hide errors silently).
3. Verify acceptance criteria: At 390x844 mobile viewport, document.documentElement.scrollWidth <= window.innerWidth (zero horizontal scroll) and primary CTAs fit cleanly inside the viewport with >= 44px tap targets.
```
</details>

## Bundled Fix Prompt (Cursor)

```text
Fix the following 7 pre-launch QA issues detected on http://127.0.0.1:40005/ (Readiness Score: 0/100, Verdict: Blocked).
Work through them in priority order (Critical -> High -> Medium), inspect the matching files, and verify each fix cleanly.

### 1. [Critical] Form Submission Failure: Form submission failed with HTTP 500
- Impact: Users trying to submit this form hit a server/API error and their submission is lost.
- URL: http://127.0.0.1:40005/api/submit
- HTTP Status: 500
- Selector: `#waitlist-form`
- Details: POST http://127.0.0.1:40005/api/submit returned HTTP 500 after submitting benign test data.
- Acceptance Criteria: Submitting valid form input returns HTTP 2xx with a clear confirmation state, and invalid/empty input shows clear inline validation without a 500 or uncaught JS error.

### 2. [Critical] Unauthenticated Internal / Admin Route: Internal/admin route /admin is accessible without login
- Impact: Logged-out visitors can open this internal admin page directly without authentication or role checks.
- URL: http://127.0.0.1:40005/admin
- HTTP Status: 200
- Details: HTTP 200 (distinct from nonexistent-route baseline 404). Page title: "Admin Dashboard — Internal Panel". Matched admin UI indicator: \badmin\s+(panel|dashboard|console|portal|controls|settings|area)\b.
- Acceptance Criteria: Unauthenticated requests to internal/admin routes and APIs are rejected server-side (HTTP 401/403 or redirect to /login) and never render admin UI or private records without a valid session + role check.

### 3. [High] Console / Runtime Error: Console error during initial page load: Analytics initialization failed: missing API key
- Impact: JavaScript runtime errors can freeze interactive components, break state updates, or leave users stuck on a blank/broken screen.
- URL: http://127.0.0.1:40005/
- Error: Analytics initialization failed: missing API key
- Details: Captured via console.error during initial page load.
- Acceptance Criteria: Loading and interacting with the page produces zero uncaught exceptions, console.error logs, or failed 4xx/5xx asset/API requests.

### 4. [High] Console / Runtime Error: Uncaught JS error during initial page load: Cannot read properties of null (reading 'mount')
- Impact: JavaScript runtime errors can freeze interactive components, break state updates, or leave users stuck on a blank/broken screen.
- URL: http://127.0.0.1:40005/
- Error: Cannot read properties of null (reading 'mount') (TypeError: Cannot read properties of null (reading 'mount') |     at http://127.0.0.1:40005/:88:20)
- Details: Captured via pageerror during initial page load.
- Acceptance Criteria: Loading and interacting with the page produces zero uncaught exceptions, console.error logs, or failed 4xx/5xx asset/API requests.

### 5. [High] Broken Link: Broken link "Pricing Docs" returns HTTP 404
- Impact: Users clicking this link hit a dead end instead of the intended page.
- URL: http://127.0.0.1:40005/broken-page
- HTTP Status: 404
- Link Text: "Pricing Docs"
- Details: Same-origin internal link
- Acceptance Criteria: The link resolves to a valid HTTP 200 page (or is updated/removed if the route no longer exists) with no 4xx/5xx response.

### 6. [High] Dead Button: Dead button: "Start Free Trial" does nothing when clicked
- Impact: First-time users clicking this button see zero navigation, zero modal/UI change, and zero network activity — a classic vibe-coded launch breaker.
- URL: http://127.0.0.1:40005/
- Selector: `#dead-cta`
- Button Label: "Start Free Trial"
- Details: No URL change, no DOM/ARIA/modal mutation, no network request, and no input focus change within 350ms.
- Acceptance Criteria: Clicking the button triggers its intended action (navigation, modal/state change, or API request with visible user feedback) and produces zero console errors.

### 7. [High] Mobile Layout Overflow: Mobile horizontal layout overflow (+288px past 390px viewport)
- Impact: Phone users see a broken side-scrolling layout where content or buttons bleed off the right edge of the screen.
- URL: http://127.0.0.1:40005/
- Selector: `div.wide-promo-banner`
- Viewport: 390x844
- Horizontal Overflow: +288px (scrollWidth 678px vs viewport 390px)
- Offending Elements: div.wide-promo-banner (654px)
- Details: scrollWidth=678px vs innerWidth=390px.
- Acceptance Criteria: At 390x844 mobile viewport, document.documentElement.scrollWidth <= window.innerWidth (zero horizontal scroll) and primary CTAs fit cleanly inside the viewport with >= 44px tap targets.
```
