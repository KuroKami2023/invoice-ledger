import { cn } from '../../lib/utils.js';

export function Badge({ className, tone = 'neutral', ...props }) {
  const tones = {
    neutral: 'border-line bg-surface text-muted',
    hot: 'border-brand bg-transparent text-brand',
    solid: 'border-brand bg-brand text-white',
    soft: 'border-transparent bg-thead text-ink',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider',
        tones[tone] || tones.neutral,
        className,
      )}
      {...props}
    />
  );
}
