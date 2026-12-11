# Invoice Ledger & Payment Chaser — User Guide (non-technical)

## What this is

This is a simple invoice book for a small business or freelance finance work. It keeps every invoice you've issued in one list, shows you who owes money and how late they are, and writes a polite payment reminder for you — you decide if and when it gets sent.

**Who it's for:** anyone who issues invoices and currently tracks them in a spreadsheet, email threads, or memory.

## Try it with the sample data

Open [`../dist/index.html`](../dist/index.html). You'll see a sample ledger with 8 fictional invoices — a few already overdue. Nothing you do to the sample is permanent unless you keep it: **Reset sample data** brings the original back.

## The basics

**Add an invoice** — fill in the client, invoice number, amount and due date, then click *Add to ledger*. It refuses likely duplicates (same invoice number, or same client + amount + date) and tells you why — that's the double-payment guard doing its job.

**Move it through its life** — every row has a status dropdown: *Draft → Awaiting approval → Approved → Sent → Paid*. The totals at the top (outstanding, overdue, awaiting approval, collected) update themselves, and unpaid amounts are automatically grouped by how overdue they are (current, 1–30 days, 31–60, 61+).

**Chase payment politely** — in the reminder section, pick an unpaid invoice. It drafts the message ("Hi Santos Trading Co., a friendly reminder that invoice INV-… for ₱… is now X day(s) overdue…"). Copy it into email or chat yourself, or open it pre-filled in your email app. Nothing ever sends automatically.

## Bring your own data

**Import CSV** — prepare a file with these columns:

```
invoice_no,client,amount,issued,due,status
INV-2026-014,Santos Trading Co.,12500,2026-12-01,2026-12-31,sent
```

Dates use `YYYY-MM-DD`. Status is optional (`draft`, `awaiting-approval`, `approved`, `sent`, `paid`). Rows that duplicate existing ones are skipped and counted in the confirmation message.

**Export CSV** — downloads your whole ledger, sorted by due date. Good for backups or handing to an accountant.

## Good to know

- **Where is my data?** In this browser only (on this device). Clearing browser data or using a different browser starts fresh — export a CSV if you want a backup.
- **Is anything sent anywhere?** No. No accounts, no uploads. The reminder opens your own email app; it never sends by itself.
- **Amounts** are shown in Philippine pesos. The amount field accepts decimals.
- **Deleting a row** is immediate — there is no undo. Export first if unsure.
- **Reset sample data** replaces everything currently in the ledger with the original 8 sample invoices. Use it to start over.

## FAQ

**Why was my invoice rejected as a duplicate?**
It found the same invoice number, or the same client + amount + issue date. Check the existing row before adding again — this guard exists to prevent double entry (and double payment).

**Why doesn't my new invoice show in the Outstanding total?**
Outstanding only counts *Approved* and *Sent* invoices. Drafts and awaiting-approval invoices are still in progress, so they don't count as money owed yet.

**Can my accountant use this too?**
Only on the same browser/device. For shared or multi-device use, export the CSV and share the file — the app is a single-user demo by design.
