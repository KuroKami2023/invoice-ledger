import { Link } from 'react-router-dom';
import { ArrowRight, BellRing, CalendarClock, Check, Copy, Download, Landmark, Lock, Search } from 'lucide-react';
import { Button } from './components/ui/button.jsx';
import BackFab from './components/BackFab.jsx';

const CHECK = <Check className="size-3.5 text-brand" aria-hidden="true" />;

function Pain({ icon: Icon, title, children }) {
  return (
    <article className="rounded-2xl border border-line bg-surface p-6">
      <span className="mb-4 grid size-10 place-items-center rounded-[10px] bg-[#e6f4ee] text-brand"><Icon className="size-5" aria-hidden="true" /></span>
      <h3 className="font-display text-base font-extrabold tracking-tight">{title}</h3>
      <p className="mt-1.5 text-sm text-muted">{children}</p>
    </article>
  );
}
function Step({ no, title, children }) {
  return (
    <article className="rounded-b-2xl border border-t-[3px] border-line border-t-brand bg-surface p-6">
      <p className="font-display text-xs font-extrabold tracking-[0.14em] text-brand">{no}</p>
      <h3 className="mt-2 font-display text-[1.05rem] font-extrabold">{title}</h3>
      <p className="mt-1.5 text-sm text-muted">{children}</p>
    </article>
  );
}
function Feat({ icon: Icon, title, children }) {
  return (
    <article className="flex gap-3.5 rounded-2xl border border-line bg-surface p-5">
      <span className="grid size-[38px] flex-none place-items-center rounded-lg bg-[#e6f4ee] text-brand"><Icon className="size-[19px]" aria-hidden="true" /></span>
      <div><h3 className="text-[0.98rem] font-extrabold">{title}</h3><p className="mt-1 text-[13.5px] text-muted">{children}</p></div>
    </article>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen">
      <nav className="sticky top-0 z-40 bg-[#0e2233]/95 backdrop-blur" aria-label="Product">
        <div className="mx-auto flex w-full max-w-[1180px] items-center gap-6 px-[var(--gutter)] py-3.5">
          <Link to="/" className="inline-flex items-center gap-2.5 font-display text-[1.1rem] font-extrabold tracking-tight text-white">
            <span className="grid size-[34px] place-items-center rounded-lg bg-brand text-white" aria-hidden="true"><Landmark className="size-[19px]" /></span>Invoice Ledger
          </Link>
          <div className="ml-auto hidden items-center gap-6 text-sm font-semibold text-slate-300 sm:flex">
            <a className="hover:text-white" href="#/docs">Docs</a><a className="hover:text-white" href="#features">Features</a>
            <a className="hover:text-white" href="#how">How it works</a>
            <a className="hover:text-white" href="#problems">The problem</a>
          </div>
          <Button className="ml-auto sm:ml-0" onClick={() => { window.location.hash = '#/app'; }}>Open the ledger</Button>
        </div>
      </nav>

      <header className="bg-gradient-to-b from-[#0e2233] to-[#122e45] pb-20 pt-14 text-[#e8eff6]">
        <div className="mx-auto grid w-full max-w-[1180px] items-center gap-11 px-[var(--gutter)] lg:grid-cols-[1fr_1.15fr]">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#7fd1ae]">Invoice tracking for small finance teams</p>
            <h1 className="mt-3.5 font-display text-[clamp(2.1rem,4.6vw,3.3rem)] font-extrabold leading-[1.05] tracking-tight text-white">
              Get paid on time, <span className="text-[#7fd1ae]">without chasing spreadsheets.</span>
            </h1>
            <p className="mt-4 max-w-[46ch] text-[#a9bfd4]">Keep every invoice in one register — who owes you, how much, and how late — then draft the reminder so follow-up takes minutes, not an afternoon.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button size="lg" onClick={() => { window.location.hash = '#/app'; }}>Add your first invoice</Button>
              <a href="#how" className="inline-flex h-12 items-center rounded-lg border border-white/35 px-6 text-[15px] font-bold text-[#d7e5f2] hover:bg-white/10">See how it works</a>
            </div>
            <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/15 pt-5">
              <div><dt className="sr-only">Outstanding in sample</dt><dd className="font-display text-xl font-extrabold text-white">₱212,800</dd><dd className="text-xs font-semibold text-[#8fa9c4]">Outstanding in the sample ledger</dd></div>
              <div><dt className="sr-only">Overdue</dt><dd className="font-display text-xl font-extrabold text-white">3 overdue</dd><dd className="text-xs font-semibold text-[#8fa9c4]">Invoices already past due</dd></div>
              <div><dt className="sr-only">Sign-ups</dt><dd className="font-display text-xl font-extrabold text-white">0 sign-ups</dd><dd className="text-xs font-semibold text-[#8fa9c4]">Runs entirely in your browser</dd></div>
            </dl>
          </div>
          <div className="overflow-hidden rounded-2xl border border-white/25 bg-white shadow-2xl">
            <div className="flex items-center gap-1.5 border-b border-line bg-[#e8edf2] px-3.5 py-2.5" aria-hidden="true">
              <span className="size-2.5 rounded-full bg-[#e4572e]" /><span className="size-2.5 rounded-full bg-[#e8b93e]" /><span className="size-2.5 rounded-full bg-[#3aa655]" />
              <span className="ml-2.5 rounded-md border border-line bg-white px-3 py-0.5 text-xs font-semibold text-muted">invoice ledger</span>
            </div>
            <img src="assets/invoice-ledger-tool.webp" width="1280" height="800" alt="Invoice Ledger app: add-invoice form, import controls, aging buckets and ledger totals" className="block h-auto w-full" />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1180px] px-[var(--gutter)]">
        <section className="pt-[72px]" id="problems">
          <h2 className="font-display text-[clamp(1.5rem,3vw,2.1rem)] font-extrabold tracking-tight">Sound familiar?</h2>
          <p className="mt-2.5 max-w-[58ch] text-muted">Cash flow problems rarely start with bad customers. They start with nobody knowing exactly what's outstanding.</p>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            <Pain icon={Copy} title="Entered twice, paid twice">The same invoice lands by email and on paper. Without a duplicate check, it gets encoded twice — and sometimes paid twice.</Pain>
            <Pain icon={CalendarClock} title="Overdue, and nobody owns it">Invoices sit past due because follow-up is nobody's job this week. The money is still owed; the reminder just never gets written.</Pain>
            <Pain icon={Search} title="Month-end is archaeology">Reconstructing who paid what means digging through inboxes and chat threads instead of opening one register.</Pain>
          </div>
        </section>

        <section className="pt-[72px]" id="how">
          <h2 className="font-display text-[clamp(1.5rem,3vw,2.1rem)] font-extrabold tracking-tight">From issued to collected, in three steps</h2>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            <Step no="STEP 01" title="Add or import">Type the invoice in, or import a CSV of issued invoices. Duplicates — same number, or same client + amount + date — are blocked on entry.</Step>
            <Step no="STEP 02" title="Track the status">Draft → awaiting approval → approved → sent → paid. Outstanding and overdue totals update themselves, aged into current, 1–30, 31–60 and 61+ day buckets.</Step>
            <Step no="STEP 03" title="Approve the reminder">A polite, factual reminder is drafted for any unpaid invoice. You copy it into email or chat — nothing sends without you.</Step>
          </div>
        </section>

        <section className="pt-[72px]" id="features">
          <h2 className="font-display text-[clamp(1.5rem,3vw,2.1rem)] font-extrabold tracking-tight">Built for the way finance work actually happens</h2>
          <p className="mt-2.5 max-w-[58ch] text-muted">Every feature below is live in the app — open it and try it with the sample ledger.</p>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Feat icon={Copy} title="Duplicate blocking">Same invoice number — or same client, amount and date — is rejected before it reaches the ledger.</Feat>
            <Feat icon={Check} title="Approval workflow">Draft, awaiting approval, approved, sent, paid — with the status colour-coded in the table.</Feat>
            <Feat icon={CalendarClock} title="Due-date aging">Outstanding amounts bucketed automatically: current, 1–30, 31–60, 61+ days overdue.</Feat>
            <Feat icon={BellRing} title="Reminder drafts">A factual, polite message generated per invoice — copy it, or open it pre-filled in your email app.</Feat>
            <Feat icon={Download} title="CSV in, CSV out">Import issued invoices from any system, export the full ledger any time. Duplicates are skipped on import too.</Feat>
            <Feat icon={Lock} title="Private by design">Everything runs and stores in your browser. No account, no server, no uploads — your ledger stays yours.</Feat>
          </div>
        </section>

        <div className="mt-[72px] grid items-center gap-6 rounded-3xl bg-[#0e2233] p-[clamp(28px,5vw,52px)] text-[#e8eff6] lg:grid-cols-[1.4fr_auto]">
          <div>
            <h2 className="font-display text-[clamp(1.5rem,3vw,2.1rem)] font-extrabold tracking-tight text-white">Try it with the sample ledger</h2>
            <p className="mt-2 max-w-[48ch] text-[#a9bfd4]">Eight fictional invoices, three of them overdue. Add one, chase one, break nothing — reset returns it to the sample any time.</p>
          </div>
          <Button size="lg" onClick={() => { window.location.hash = '#/app'; }}>Add your first invoice <ArrowRight aria-hidden="true" /></Button>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 pb-14 pt-11 text-[13px] text-muted">
          <span>Invoice Ledger &amp; Payment Chaser · Demo build with fictional sample data.</span>
        </footer>
      </main>
      <BackFab />
    </div>
  );
}
