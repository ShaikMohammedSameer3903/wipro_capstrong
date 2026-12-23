import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/cn';

type ButtonVariant = 'primary' | 'accent' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#0e1a2b] text-white hover:bg-[#1a2b44] focus-visible:ring-[#0e1a2b]/30',
  accent:
    'bg-[#1667c8] text-white hover:bg-[#0f52a6] shadow-xs focus-visible:ring-[#1667c8]/30',
  outline:
    'border border-[#e3e8f0] bg-white text-[#0e1a2b] hover:bg-slate-50 focus-visible:ring-[#1667c8]/20',
  ghost:
    'bg-transparent text-[#3f4d63] hover:bg-slate-100 hover:text-[#0e1a2b] focus-visible:ring-slate-300',
  danger:
    'bg-[#dc2626] text-white hover:bg-red-700 focus-visible:ring-red-500/30',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-xs',
  md: 'h-10 px-4.5 text-sm',
  lg: 'h-12 px-6 text-sm',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </button>
  );
}
