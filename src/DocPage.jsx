import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { marked } from 'marked';
import { ArrowLeft, BookOpen, Wrench } from 'lucide-react';
import BackFab from './components/BackFab.jsx';

const DOCS = [
  { kind: 'user-guide', label: 'User guide', file: 'user-guide.md', icon: BookOpen,
    blurb: 'Non-technical walkthrough: what the tool does, how to use it with your own files, tips and FAQ.' },
  { kind: 'technical', label: 'Technical documentation', file: 'technical.md', icon: Wrench,
    blurb: 'For developers: architecture, data model, core logic, local storage, verification and limitations.' },
];

export function DocIndex() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto w-full max-w-[880px] px-[var(--gutter)] pt-10">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-muted hover:text-brand">
          <ArrowLeft className="size-4" aria-hidden="true" /> Back to product page
        </Link>
        <h1 className="mt-5 font-display text-[clamp(1.6rem,3.4vw,2.3rem)] font-extrabold tracking-tight">Documentation</h1>
        <p className="mt-2 max-w-[58ch] text-muted">Two guides for this project — pick the one that matches you. Both are also in the GitHub repo under <code className="rounded bg-thead px-1.5 py-px font-mono text-xs">docs/</code>.</p>
      </header>
      <main className="mx-auto grid w-full max-w-[880px] gap-4 px-[var(--gutter)] pb-16 pt-8 sm:grid-cols-2">
        {DOCS.map((d) => (
          <Link key={d.kind} to={`/docs/${d.kind}`}
            className="group rounded-2xl border border-line bg-surface p-6 shadow-sm transition hover:border-brand">
            <span className="mb-4 grid size-11 place-items-center rounded-xl bg-thead text-brand" aria-hidden="true"><d.icon className="size-5" /></span>
            <h2 className="font-display text-lg font-extrabold tracking-tight group-hover:text-brand">{d.label}</h2>
            <p className="mt-1.5 text-sm text-muted">{d.blurb}</p>
            <span className="mt-4 inline-block text-sm font-extrabold text-brand">Read the {d.kind === 'technical' ? 'technical docs' : 'user guide'} →</span>
          </Link>
        ))}
        <div className="rounded-2xl border border-dashed border-line bg-surface/60 p-6 sm:col-span-2">
          <p className="text-sm text-muted">
            Ready to use the tool itself?{' '}
            <Link to="/app" className="font-extrabold text-brand hover:underline">Open the app</Link>
            {' '}— sample data is built in, nothing to install.
          </p>
        </div>
      </main>
      <BackFab />
    </div>
  );
}

export function DocPage({ kind }) {
  const [html, setHtml] = useState('');
  const [error, setError] = useState('');
  const location = useLocation();
  const doc = DOCS.find((d) => d.kind === kind) || DOCS[0];

  useEffect(() => {
    let alive = true;
    fetch(`docs/${doc.file}`)
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.text(); })
      .then((md) => { if (alive) setHtml(marked.parse(md)); })
      .catch((e) => { if (alive) setError(`Could not load this document (${e.message}). It is also available as ${doc.file} in the GitHub repository.`); });
    return () => { alive = false; };
  }, [doc.file]);

  useEffect(() => { window.scrollTo(0, 0); }, [location.pathname]);

  return (
    <div className="min-h-screen">
      <header className="mx-auto w-full max-w-[880px] px-[var(--gutter)] pt-10">
        <Link to="/docs" className="inline-flex items-center gap-2 text-sm font-bold text-muted hover:text-brand">
          <ArrowLeft className="size-4" aria-hidden="true" /> All documentation
        </Link>
        <nav className="mt-5 flex flex-wrap gap-2" aria-label="Documentation">
          {DOCS.map((d) => (
            <Link key={d.kind} to={`/docs/${d.kind}`} aria-current={d.kind === kind ? 'page' : undefined}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-extrabold ${d.kind === kind ? 'border-brand bg-brand text-white' : 'border-line bg-surface text-ink hover:border-brand'}`}>
              <d.icon className="size-4" aria-hidden="true" />{d.label}
            </Link>
          ))}
          <Link to="/app" className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-extrabold text-ink hover:border-brand">
            Open the app →
          </Link>
        </nav>
      </header>
      <main className="mx-auto w-full max-w-[880px] px-[var(--gutter)] pb-20 pt-8">
        {error && (
          <div className="rounded-2xl border border-line bg-surface p-6 text-muted" role="alert">{error}</div>
        )}
        {!error && html && (
          <article className="docs-body" dangerouslySetInnerHTML={{ __html: html }} />
        )}
        {!error && !html && (
          <p className="text-muted" role="status">Loading documentation…</p>
        )}
      </main>
      <BackFab />
    </div>
  );
}
