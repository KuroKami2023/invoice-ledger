import { cn } from '../../lib/utils.js';

export function Card({ className, ...props }) {
  return <div className={cn('rounded-xl border border-line bg-surface shadow-[0_1px_2px_rgba(16,24,40,.05)]', className)} {...props} />;
}
export function CardHeader({ className, ...props }) {
  return <div className={cn('flex flex-col gap-1.5 p-5 pb-0', className)} {...props} />;
}
export function CardTitle({ className, ...props }) {
  return <h3 className={cn('font-display text-[1.02rem] font-extrabold tracking-tight', className)} {...props} />;
}
export function CardContent({ className, ...props }) {
  return <div className={cn('p-5', className)} {...props} />;
}
