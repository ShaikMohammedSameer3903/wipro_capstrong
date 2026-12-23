import { cn } from '../../utils/cn';

const BADGE_CLASSES = {
    navy: 'bg-[#0e1a2b] text-white border-[#0e1a2b]',
    emerald: 'bg-emerald-50 text-[#0f8b6d] border-emerald-200',
    neutral: 'bg-slate-100 text-[#3f4d63] border-[#e3e8f0]',
    warning: 'bg-amber-50 text-amber-800 border-amber-200',
    danger: 'bg-red-50 text-red-700 border-red-200',
};

export function Badge({ variant = 'neutral', className, children }) {
    return (<span className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold', BADGE_CLASSES[variant], className)}>
      {children}
    </span>);
}
