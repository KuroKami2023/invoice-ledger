import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Bell, BookOpen, Download, Landmark, RefreshCw, Trash2, Upload } from 'lucide-react';
import { Button } from './components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card.jsx';
import { Badge } from './components/ui/badge.jsx';
import BackFab from './components/BackFab.jsx';

const KEY = 'invoiceLedger.v1';
const STATUSES = ['draft', 'awaiting-approval', 'approved', 'sent', 'paid'];
const STATUS_LABEL = { draft: 'Draft', 'awaiting-approval': 'Awaiting approval', approved: 'Approved', sent: 'Sent', paid: 'Paid' };
const STATUS_STYLE = {
  draft: 'bg-slate-100 text-slate-600 border-line',
  'awaiting-approval': 'bg-amber-100 text-amber-800 border-amber-300',
  approved: 'bg-blue-100 text-blue-800 border-blue-300',
  sent: 'bg-violet-100 text-violet-800 border-violet-300',
  paid: 'bg-green-100 text-green-800 border-green-300',
};

function pad(n) { return String(n).padStart(2, '0'); }
function iso(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
function offset(days) { const d = new Date(); d.setDate(d.getDate() + days); return iso(d); }
function todayIso() { return iso(new Date()); }
function fmtD(s) {
  const d = new Date(`${s}T00:00:00`);
  return Number.isNaN(d) ? s : d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
}
function daysBetween(a, b) { return Math.round((new Date(b) - new Date(a)) / 86400000); }
function money(n) { return `₱${Number(n || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`; }
function splitLine(line) {
  const out = []; let cur = ''; let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQ) {
      if (ch === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else inQ = false; }
      else cur += ch;
    } else if (ch === '"') inQ = true;
    else if (ch === ',') { out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur); return out;
}
function downloadCSV(name, rows) {
  const csv = rows.map((r) => r.map((c) => {
    const v = String(c == null ? '' : c);
    return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
  }).join(',')).join('\r\n');
  const blob = new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}
function loadInitial() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const arr = JSON.parse(raw); if (Array.isArray(arr) && arr.length) return arr; }
  } catch { /* fall through to sample */ }
  return null;
}
function sample() {
  return [
    { no: 'INV-2026-001', client: 'Santos Trading Co.', amount: 48250, issued: offset(-34), due: offset(-4), status: 'sent' },
    { no: 'INV-2026-002', client: 'Laoag Fresh Foods', amount: 12750, issued: offset(-21), due: offset(9), status: 'sent' },
    { no: 'INV-2026-003', client: 'Rivera Logistics', amount: 96500, issued: offset(-48), due: offset(-18), status: 'sent' },
    { no: 'INV-2026-004', client: 'Kapitolyo Hardware', amount: 8300, issued: offset(-6), due: offset(24), status: 'awaiting-approval' },
    { no: 'INV-2026-005', client: 'Manalo Dental Clinic', amount: 21400, issued: offset(-12), due: offset(18), status: 'approved' },
    { no: 'INV-2026-006', client: 'Santos Trading Co.', amount: 15200, issued: offset(-2), due: offset(28), status: 'draft' },
    { no: 'INV-2026-007', client: 'Velasco Realty', amount: 73000, issued: offset(-40), due: offset(-10), status: 'paid' },
    { no: 'INV-2026-008', client: 'Northwind Garments', amount: 33900, issued: offset(-61), due: offset(-31), status: 'sent' },
  ];
}
function isOverdue(inv) { return inv.status !== 'paid' && inv.status !== 'draft' && inv.due < todayIso(); }

export default function Tool() {
  const [invoices, setInvoices] = useState(() => loadInitial() || sample());
  const [formMsg, setFormMsg] = useState('');
  const [importMsg, setImportMsg] = useState('');
  const [chaseMsg, setChaseMsg] = useState('');
  const [chaseNo, setChaseNo] = useState('');
  const fileRef = useRef(null);

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(invoices)); } catch { /* private mode */ } }, [invoices]);

  const sorted = useMemo(() => invoices.slice().sort((a, b) => (a.due < b.due ? -1 : 1)), [invoices]);
  const totals = useMemo(() => {
    const today = todayIso();
    let outstanding = 0, overdueAmt = 0, awaiting = 0, paid = 0;
    const buckets = { current: 0, d30: 0, d60: 0, d90: 0 };
    invoices.forEach((inv) => {
      const amt = Number(inv.amount) || 0;
      if (inv.status === 'approved' || inv.status === 'sent') {
        outstanding += amt;
        const late = daysBetween(inv.due, today);
        if (late <= 0) buckets.current += amt;
        else if (late <= 30) buckets.d30 += amt;
        else if (late <= 60) buckets.d60 += amt;
        else buckets.d90 += amt;
        if (isOverdue(inv)) overdueAmt += amt;
      }
      if (inv.status === 'awaiting-approval') awaiting++;
      if (inv.status === 'paid') paid += amt;
    });
    return { outstanding, overdueAmt, awaiting, paid, buckets };
  }, [invoices]);

  const unpaid = sorted.filter((i) => i.status !== 'paid');
  const chaseInv = unpaid.find((i) => i.no === chaseNo) || unpaid[0] || null;
  const chaseText = useMemo(() => {
    if (!chaseInv) return '';
    const od = isOverdue(chaseInv);
    return `Hi ${chaseInv.client},\n\n${
      od
        ? `A friendly reminder that invoice ${chaseInv.no} for ${money(chaseInv.amount)}, due ${fmtD(chaseInv.due)}, is now ${daysBetween(chaseInv.due, todayIso())} day(s) overdue.\n`
        : `This is a heads-up that invoice ${chaseInv.no} for ${money(chaseInv.amount)} is due on ${fmtD(chaseInv.due)}.\n`
    }\nPlease let us know if you need a copy of the invoice or anything else from our side. If payment is already on its way, please disregard this note — and thank you.\n\n— Accounts`;
  }, [chaseInv]);

  function isDup(candidate) {
    return invoices.some((x) =>
      x.no.trim().toLowerCase() === candidate.no.trim().toLowerCase() ||
      (x.client.trim().toLowerCase() === candidate.client.trim().toLowerCase() &&
        Math.abs(Number(x.amount) - Number(candidate.amount)) < 0.005 &&
        x.issued === candidate.issued));
  }

  function onAdd(ev) {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    const inv = {
      no: String(fd.get('no') || '').trim(),
      client: String(fd.get('client') || '').trim(),
      amount: parseFloat(fd.get('amount')),
      issued: todayIso(),
      due: String(fd.get('due') || ''),
      status: 'draft',
    };
    if (!inv.no || !inv.client || !(inv.amount > 0) || !inv.due) {
      setFormMsg('Check the fields — client, invoice no., a positive amount and a due date are required.');
      return;
    }
    if (isDup(inv)) {
      setFormMsg('Possible duplicate blocked. Same invoice number, or same client + amount + date, already exists in the ledger.');
      return;
    }
    setInvoices((prev) => [...prev, inv]);
    setFormMsg(`Added ${inv.no} as a draft. Move it to “Awaiting approval” in the table.`);
    ev.currentTarget.reset();
    const due = document.getElementById('f-due');
    if (due) due.value = offset(14);
  }

  function onImport(ev) {
    const file = ev.target.files && ev.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const lines = String(reader.result || '').split(/\r\n|\n|\r/).filter((l) => l.trim() !== '');
      if (lines.length < 2) { setImportMsg('No data rows. Expected a header row plus invoice lines.'); return; }
      const head = splitLine(lines[0]).map((h) => h.trim().toLowerCase().replace(/[^a-z0-9]/g, ''));
      const idx = (names) => head.findIndex((h) => names.includes(h));
      const cNo = idx(['invoiceno', 'invoice', 'no']);
      const cCl = idx(['client', 'customer', 'name']);
      const cAm = idx(['amount', 'total']);
      const cIs = idx(['issued', 'issuedate']);
      const cDu = idx(['due', 'duedate']);
      const cSt = idx(['status']);
      if (cNo < 0 || cCl < 0 || cAm < 0) { setImportMsg('Missing columns. Need at least invoice_no, client and amount headers.'); return; }
      const added = []; let dup = 0; let bad = 0;
      const working = invoices.slice();
      for (let li = 1; li < lines.length; li++) {
        const c = splitLine(lines[li]);
        const g = (i, fb = '') => (i < 0 ? fb : String(c[i] || '').trim());
        const stRaw = g(cSt, 'draft').toLowerCase();
        const inv = {
          no: g(cNo), client: g(cCl), amount: parseFloat(g(cAm)),
          issued: g(cIs, todayIso()), due: g(cDu, offset(14)),
          status: STATUSES.includes(stRaw) ? stRaw : 'draft',
        };
        if (!inv.no || !inv.client || !(inv.amount > 0)) { bad++; continue; }
        const dupHit = working.some((x) =>
          x.no.trim().toLowerCase() === inv.no.trim().toLowerCase() ||
          (x.client.trim().toLowerCase() === inv.client.trim().toLowerCase() && Math.abs(Number(x.amount) - Number(inv.amount)) < 0.005 && x.issued === inv.issued));
        if (dupHit) { dup++; continue; }
        working.push(inv); added.push(inv);
      }
      setInvoices(working);
      setImportMsg(`Imported ${added.length} invoice(s); skipped ${dup} duplicate(s)${bad ? ` and ${bad} unreadable row(s)` : ''}.`);
    };
    reader.onerror = () => setImportMsg('Could not read that file.');
    reader.readAsText(file);
    ev.target.value = '';
  }

  const todayLabel = new Date().toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  const mailtoHref = chaseInv
    ? `mailto:?subject=${encodeURIComponent(`Payment reminder — ${chaseInv.no}`)}&body=${encodeURIComponent(chaseText)}`
    : 'mailto:?subject=Payment%20reminder';

  return (
    <div className="md:grid md:grid-cols-[250px_minmax(0,1fr)] md:min-h-screen">
      <aside className="bg-side text-slate-300 flex flex-col gap-2 p-5 md:sticky md:top-0 md:h-screen max-md:py-4" aria-label="Invoice Ledger">
        <div className="flex items-center gap-3 text-white">
          <span className="grid size-9 place-items-center rounded-lg bg-brand text-white" aria-hidden="true"><Landmark className="size-5" /></span>
          <span><b className="block font-display text-lg leading-tight tracking-tight">Invoice Ledger</b><small className="text-slate-400">Payment Chaser</small></span>
        </div>
        <nav className="mt-6 flex gap-1 max-md:flex-row max-md:overflow-x-auto md:grid" aria-label="App">
          <a href="#ledger" className="flex items-center gap-2.5 rounded-lg bg-brand px-3 py-2.5 text-sm font-semibold text-white whitespace-nowrap"><BookOpen className="size-4" aria-hidden="true" />Ledger</a>
          <a href="#chaser" className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-semibold hover:bg-white/10 hover:text-white whitespace-nowrap"><Bell className="size-4" aria-hidden="true" />Payment reminders</a>
          <a href="#import-export" className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-semibold hover:bg-white/10 hover:text-white whitespace-nowrap"><Upload className="size-4" aria-hidden="true" />Import &amp; export</a>
        </nav>
        <div className="mt-auto flex items-center gap-3 border-t border-white/10 pt-4 text-white max-md:hidden">
          <span className="grid size-9 place-items-center rounded-full bg-brand text-[13px] font-extrabold" aria-hidden="true">GB</span>
          <span><b className="block text-sm">Gerome Blanco</b><small className="text-slate-400">Owner</small></span>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="flex items-center justify-end px-[var(--gutter)] pt-5">
          <span className="text-[13px] font-bold text-muted" aria-label="Today">{todayLabel}</span>
        </header>

        <main className="mx-auto w-full max-w-[1220px] px-[var(--gutter)] pb-16">
          <p className="mt-4 text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand">Software &amp; Automation · Finance Ops</p>
          <h1 className="mt-2 font-display text-[clamp(1.55rem,3vw,2.15rem)] font-extrabold leading-[1.08] tracking-tight">Invoice Ledger &amp; Payment Chaser</h1>
          <p className="mt-2.5 max-w-[64ch] text-muted">
            One register for every invoice: draft, approval, sent, paid. Duplicates are blocked on entry, overdue amounts are aged
            automatically, and a polite reminder is drafted for you — you approve it before it goes anywhere.
          </p>

          <div className="mt-7 grid gap-5 lg:grid-cols-[1.15fr_1fr]" id="import-export">
            <Card>
              <CardHeader><CardTitle>Add an invoice</CardTitle>
                <p className="text-[13.5px] text-muted">Same invoice number, or same client + amount + date, is rejected as a likely duplicate.</p>
              </CardHeader>
              <CardContent>
                <form id="add-form" onSubmit={onAdd}>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="grid gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-muted">Client
                      <input id="f-client" name="client" required placeholder="e.g. Santos Trading Co." className="rounded-lg border border-line bg-surface px-3 py-2.5 text-[15px] font-normal normal-case tracking-normal text-ink" />
                    </label>
                    <label className="grid gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-muted">Invoice no.
                      <input id="f-no" name="no" required placeholder="INV-2026-014" className="rounded-lg border border-line bg-surface px-3 py-2.5 text-[15px] font-normal normal-case tracking-normal text-ink" />
                    </label>
                    <label className="grid gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-muted">Amount (₱)
                      <input id="f-amount" name="amount" type="number" min="0" step="0.01" required placeholder="12500" className="rounded-lg border border-line bg-surface px-3 py-2.5 text-[15px] font-normal normal-case tracking-normal text-ink" />
                    </label>
                    <label className="grid gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-muted">Due date
                      <input id="f-due" name="due" type="date" required defaultValue={offset(14)} className="rounded-lg border border-line bg-surface px-3 py-2.5 text-[15px] font-normal normal-case tracking-normal text-ink" />
                    </label>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <Button type="submit">Add to ledger</Button>
                    <Button type="button" variant="outline" onClick={() => { setInvoices(sample()); setFormMsg('Sample data restored.'); }}>
                      <RefreshCw aria-hidden="true" /> Reset sample data
                    </Button>
                  </div>
                  {formMsg && <p className="mt-3.5 text-sm font-semibold text-muted" role="status" aria-live="polite">{formMsg}</p>}
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Import or export</CardTitle>
                <p className="text-[13.5px] text-muted">
                  CSV columns: <code className="rounded bg-thead px-1.5 py-px font-mono text-xs">invoice_no, client, amount, issued, due, status</code>.
                  Dates <code className="rounded bg-thead px-1.5 py-px font-mono text-xs">YYYY-MM-DD</code>. Duplicate rows are skipped on import too.
                </p>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2.5">
                  <Button variant="outline" onClick={() => fileRef.current && fileRef.current.click()}><Upload aria-hidden="true" /> Import CSV</Button>
                  <input ref={fileRef} id="csv-input" type="file" accept=".csv,text/csv" className="sr-only" onChange={onImport} aria-label="Import invoices CSV" />
                  <Button variant="outline" onClick={() => downloadCSV('invoice-ledger.csv', [['invoice_no', 'client', 'amount', 'issued', 'due', 'status']].concat(sorted.map((i) => [i.no, i.client, Number(i.amount).toFixed(2), i.issued, i.due, i.status])))}><Download aria-hidden="true" /> Export ledger CSV</Button>
                </div>
                {importMsg && <p className="mt-3.5 text-sm font-semibold text-muted" role="status" aria-live="polite">{importMsg}</p>}
                <div className="mt-4 flex flex-wrap gap-2" aria-label="Aging buckets for unpaid invoices">
                  <span className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-[13px] font-bold">Current <b className="text-brand">{money(totals.buckets.current)}</b></span>
                  <span className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-[13px] font-bold">Overdue 1–30d <b className="text-brand">{money(totals.buckets.d30)}</b></span>
                  <span className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-[13px] font-bold">31–60d <b className="text-brand">{money(totals.buckets.d60)}</b></span>
                  <span className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-[13px] font-bold">61d+ <b className="text-brand">{money(totals.buckets.d90)}</b></span>
                </div>
              </CardContent>
            </Card>
          </div>

          <section className="mt-6 grid grid-cols-2 gap-3.5 lg:grid-cols-4" aria-label="Ledger totals">
            {[
              ['kpi-outstanding', money(totals.outstanding), 'Outstanding (approved + sent)'],
              ['kpi-overdue', money(totals.overdueAmt), 'Overdue amount'],
              ['kpi-approval', String(totals.awaiting), 'Awaiting approval'],
              ['kpi-paid', money(totals.paid), 'Collected (paid invoices)'],
            ].map(([id, val, label]) => (
              <div key={id} className="rounded-xl border border-line border-t-[3px] border-t-brand bg-surface p-4">
                <p id={id} className="font-display text-[clamp(1.35rem,2.6vw,1.95rem)] font-extrabold leading-tight tabular-nums">{val}</p>
                <p className="mt-1.5 text-[12.5px] text-muted">{label}</p>
              </div>
            ))}
          </section>

          <section className="mt-9 scroll-mt-5" id="ledger" aria-labelledby="ledger-title">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 id="ledger-title" className="font-display text-[clamp(1.15rem,2.2vw,1.45rem)] font-extrabold tracking-tight">The ledger</h2>
              <p className="text-[13.5px] text-muted">Status changes save automatically on this device.</p>
            </div>
            <div className="mt-4 overflow-auto rounded-xl border border-line bg-surface shadow-sm">
              <table className="w-full min-w-[820px] border-collapse text-sm tabular-nums">
                <thead>
                  <tr className="bg-thead text-left text-[11px] uppercase tracking-wider text-muted">
                    <th className="px-3.5 py-2.5 font-extrabold">Invoice</th><th className="px-3.5 py-2.5 font-extrabold">Client</th>
                    <th className="px-3.5 py-2.5 text-right font-extrabold">Amount</th><th className="px-3.5 py-2.5 font-extrabold">Issued</th>
                    <th className="px-3.5 py-2.5 font-extrabold">Due</th><th className="px-3.5 py-2.5 font-extrabold">Status</th><th className="px-3.5 py-2.5"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody id="ledger-body">
                  {sorted.length ? sorted.map((inv) => {
                    const od = isOverdue(inv);
                    return (
                      <tr key={inv.no} className="border-t border-line hover:bg-black/[0.035]">
                        <td className="px-3.5 py-2.5"><b>{inv.no}</b></td>
                        <td className="px-3.5 py-2.5">{inv.client}</td>
                        <td className="px-3.5 py-2.5 text-right">{money(inv.amount)}</td>
                        <td className="px-3.5 py-2.5">{fmtD(inv.issued)}</td>
                        <td className="px-3.5 py-2.5">{fmtD(inv.due)}{' '}
                          {inv.status === 'paid'
                            ? <Badge tone="solid">Paid</Badge>
                            : od ? <Badge tone="hot">Overdue {daysBetween(inv.due, todayIso())}d</Badge> : <Badge>{STATUS_LABEL[inv.status]}</Badge>}
                        </td>
                        <td className="px-3.5 py-2.5">
                          <label className="sr-only" htmlFor={`st-${inv.no}`}>Status for {inv.no}</label>
                          <select id={`st-${inv.no}`} value={inv.status}
                            onChange={(e) => setInvoices((prev) => prev.map((x) => (x.no === inv.no ? { ...x, status: e.target.value } : x)))}
                            className={`rounded-full border px-2.5 py-1.5 text-[13px] font-bold ${STATUS_STYLE[inv.status] || STATUS_STYLE.draft}`}>
                            {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                          </select>
                        </td>
                        <td className="px-3.5 py-2.5">
                          <Button variant="ghost" size="sm" aria-label={`Delete ${inv.no}`} onClick={() => setInvoices((prev) => prev.filter((x) => x.no !== inv.no))}><Trash2 aria-hidden="true" /></Button>
                        </td>
                      </tr>
                    );
                  }) : <tr><td colSpan={7} className="px-4 py-7 text-center text-muted">No invoices yet — add one above or load the sample.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mt-9 scroll-mt-5" id="chaser" aria-labelledby="chaser-title">
            <h2 id="chaser-title" className="font-display text-[clamp(1.15rem,2.2vw,1.45rem)] font-extrabold tracking-tight">Draft a payment reminder</h2>
            <p className="mt-1.5 max-w-[62ch] text-sm text-muted">Pick an unpaid invoice. The draft stays polite and factual; nothing is sent for you — copy it into email or chat when you're ready. “Open in email” only fills a compose window.</p>
            <Card className="mt-4">
              <CardContent>
                <label className="grid max-w-[520px] gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-muted" htmlFor="chase-select">Invoice
                  <select id="chase-select" value={chaseInv ? chaseInv.no : ''} onChange={(e) => setChaseNo(e.target.value)} className="rounded-lg border border-line bg-surface px-3 py-2.5 text-[15px] font-normal normal-case tracking-normal text-ink">
                    {unpaid.length ? unpaid.map((i) => (
                      <option key={i.no} value={i.no}>{i.no} · {i.client} · {money(i.amount)}{isOverdue(i) ? ' · OVERDUE' : ''}</option>
                    )) : <option value="">No unpaid invoices</option>}
                  </select>
                </label>
                <label className="mt-3.5 grid gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-muted" htmlFor="chase-text">Reminder draft
                  <textarea id="chase-text" readOnly value={chaseText} rows={6} className="rounded-lg border border-line bg-surface px-3 py-2.5 text-[15px] font-normal normal-case tracking-normal leading-relaxed text-ink" />
                </label>
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <Button onClick={async () => {
                    try { await navigator.clipboard.writeText(chaseText); setChaseMsg('Reminder copied. Paste it into email or chat.'); }
                    catch { setChaseMsg('Copy blocked by the browser — select the text above and copy manually.'); }
                  }}>Copy reminder</Button>
                  <a href={mailtoHref} className="inline-flex h-10 items-center rounded-lg border border-line bg-surface px-5 text-sm font-bold text-ink hover:border-muted">Open in email</a>
                  {chaseMsg && <span className="text-sm font-semibold text-muted" role="status" aria-live="polite">{chaseMsg}</span>}
                </div>
              </CardContent>
            </Card>
          </section>

          <footer className="mt-12 border-t border-line pt-8 pb-12 text-[13px] text-muted">
            <p>Sample clients and invoices are fictional. Your ledger is stored only in this browser (localStorage) — clear it any time with “Reset sample data.” Built by Gerome Blanco · Software &amp; Automation Engineer.</p>
          </footer>
        </main>
      </div>
      <BackFab />
    </div>
  );
}
