import { ArrowLeft } from 'lucide-react';

export default function BackFab() {
  return (
    <a href="https://gerome-blanco.vercel.app" aria-label="Back to portfolio"
       className="back-fab fixed bottom-4 right-4 z-50 inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-[13.5px] font-extrabold text-white shadow-lg ring-1 ring-white/25 hover:brightness-110">
      <ArrowLeft className="size-4" aria-hidden="true" /> Back to portfolio
    </a>
  );
}
