# PayTrail — Invoice Ledger & Payment Chaser

One register for every invoice — draft, approval, sent, paid — with duplicate blocking, due-date aging, and drafted payment reminders.

- **Landing page:** [`landing.html`](landing.html)
- **App:** [`index.html`](index.html) (open it, or serve the repo root — see the portfolio README)
- **Non-technical user guide:** [`docs/USER-GUIDE.md`](docs/USER-GUIDE.md)
- **Technical documentation:** [`docs/TECHNICAL.md`](docs/TECHNICAL.md)

## Quick start

1. Open `index.html`. A fictional sample ledger (8 invoices) loads on first visit.
2. Add an invoice with the form — duplicates (same invoice no., or same client + amount + date) are rejected.
3. Move invoices through the status dropdown; outstanding/overdue totals and aging buckets update automatically.
4. Pick an unpaid invoice in the reminder section to draft, copy, or email a payment reminder.
5. Import/export CSV any time. Data persists in your browser (`localStorage` key `invoiceLedger.v1`); **Reset sample data** restores the sample.

## Stack

Single self-contained HTML file — vanilla HTML/CSS/JavaScript, no build step, no backend, no network calls. Fonts are self-hosted from the portfolio (`fonts/`).
