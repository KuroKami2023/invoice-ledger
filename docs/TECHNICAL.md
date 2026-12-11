# Invoice Ledger & Payment Chaser — Technical Documentation

## Purpose

A single-file, browser-local invoice register with an approval workflow, duplicate detection, receivables aging, CSV import/export, and generated payment-reminder drafts. Built as a portfolio demo of the document/finance automation work described in the resume; designed to be opened and used immediately with fictional sample data.

## Architecture

- **Form factor:** one static HTML file (`index.html`) — markup, CSS, and all JavaScript inline. No framework, bundler, or backend.
- **State:** an in-memory `invoices[]` array is the single source of truth. Every mutation goes through `save()` → `render()`.
- **Persistence:** `localStorage` key `invoiceLedger.v1` (JSON array). First load (or corrupted/empty storage) seeds the fictional sample ledger. Storage failures (private mode) are caught and the app continues in-memory.
- **Rendering:** full-table re-render on every change (`render()` rebuilds tbody, KPIs, aging chips, and the reminder `<select>`). Demo scale (tens of rows) makes this imperceptible and keeps the code simple and consistent.
- **Styling:** portfolio design tokens (CSS custom properties) with a per-product green accent, sidebar app shell (Invoice Ledger brand) that collapses to a top bar under 900px.

## Data model

```json
{ "no": "INV-2026-001", "client": "Santos Trading Co.", "amount": 48250,
  "issued": "2026-11-07", "due": "2026-12-07", "status": "sent" }
```

- `status` ∈ `draft | awaiting-approval | approved | sent | paid` (single source: the `STATUSES` array drives both the table `<select>` options and import validation).
- Dates are ISO `YYYY-MM-DD` internally; displayed locally (`en-PH`, e.g. “Nov 10, 2026”). Exports remain ISO.
- `no` is the identity key used by row actions (status change, delete). Invoice numbers are expected unique per ledger — enforced by duplicate detection.

## Core logic

### Duplicate detection (`isDup`)
An incoming invoice is rejected when either rule matches an existing row:

1. Same invoice number (case-insensitive, trimmed), **or**
2. Same client (case-insensitive) + same amount (within ₱0.005) + same issued date.

Applied on manual add and on every imported row; import reports added/skipped counts.

### Aging & totals
Computed in `render()` over the array: outstanding = `approved + sent`; overdue = outstanding with `due < today`; aging buckets by days overdue (≤0 current, 1–30, 31–60, 61+). `paid` sums collected. `draft`/`awaiting-approval` are excluded from receivables.

### Reminders
`updateChaser()` builds a template message per selected unpaid invoice (overdue wording differs from upcoming-due wording), populates a readonly textarea, supports clipboard copy (Clipboard API with `execCommand` fallback) and a `mailto:` compose link. Nothing is ever sent automatically.

### CSV
- **Import:** quote-aware line splitter; header mapping is alias-based (`invoice_no|invoice|no`, `client|customer|name`, `amount|total`, `issued`, `due`, `status`), ISO dates expected, unknown statuses fall back to `draft`, duplicate/unreadable rows counted and reported.
- **Export:** generated client-side via `Blob` + object URL; UTF-8 BOM for spreadsheet compatibility; rows sorted by due date; amounts fixed to 2dp.

## Sample data

Eight fictional invoices generated relative to “today” at seed time (`offset(days)`), so overdue/aging states are always realistic regardless of when the demo is opened. “Reset sample data” re-seeds and overwrites stored state.

## Browser APIs used

`localStorage`, `Blob`/`URL.createObjectURL` (downloads), `FileReader` (import), Clipboard API, `mailto:` compose. No network requests; fonts load from the sibling `../fonts/` directory when served from the repo root.

## Accessibility & responsiveness

Semantic landmarks, labelled form controls, `aria-live` status regions for form/import feedback, visible focus outlines, tables scroll within their container on small screens, sidebar collapses under 900px. Reduced-motion preferences disable transitions in the portfolio shell CSS.

## Verification

Exercised with Playwright (Chromium) end-to-end: sample seed (8 rows), add invoice, duplicate rejection, status change updating outstanding total (₱212,800 → ₱217,800 in test), reminder copy, CSV export content, CSV import (1 added / 1 duplicate skipped), persistence across reload, delete — plus HTTP 200 serving and mobile-width overflow checks. Zero console/page errors.

## Limitations & extension points

- Single-user, single-browser storage — no sync, auth, or multi-currency (amounts are plain numbers formatted as PHP).
- Full re-render per change; fine at demo scale, would virtualise for thousands of rows.
- Natural extensions: OCR invoice intake (photo/PDF → fields), PO matching, partial payments, server-backed shared ledger, due-date reminder automation via n8n/webhooks.
