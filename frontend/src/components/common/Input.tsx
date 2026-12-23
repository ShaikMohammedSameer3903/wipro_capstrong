import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../utils/cn';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  rightAdornment?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, rightAdornment, id, className, ...props },
  ref
) {
  const generatedId = useId();
  const inputId = id || props.name || generatedId;

  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-[#0e1a2b]"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? 'true' : undefined}
          className={cn(
            'w-full rounded-xl border border-[#e3e8f0] bg-white px-3.5 py-2.5 text-sm text-[#0e1a2b] placeholder:text-slate-400 transition focus:border-[#1667c8] focus:outline-none focus:ring-2 focus:ring-[#1667c8]/15 disabled:bg-slate-50 disabled:text-slate-500',
            rightAdornment ? 'pr-11' : '',
            error ? 'border-[#dc2626] focus:border-[#dc2626] focus:ring-red-500/15' : '',
            className
          )}
          {...props}
        />
        {rightAdornment && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-2.5">
            {rightAdornment}
          </div>
        )}
      </div>
      {error ? (
        <p role="alert" className="text-xs font-medium text-[#dc2626]">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-[#64748b]">{hint}</p>
      ) : null}
    </div>
  );
});
