import { forwardRef, useId, type SelectHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, options, error, id, className, ...props },
  ref
) {
  const generatedId = useId();
  const selectId = id || props.name || generatedId;

  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={selectId}
          className="block text-sm font-medium text-[#0e1a2b]"
        >
          {label}
        </label>
      )}
      <select
        ref={ref}
        id={selectId}
        aria-invalid={error ? 'true' : undefined}
        className={cn(
          'w-full rounded-xl border border-[#e3e8f0] bg-white px-3.5 py-2.5 text-sm text-[#0e1a2b] transition focus:border-[#1667c8] focus:outline-none focus:ring-2 focus:ring-[#1667c8]/15',
          error ? 'border-[#dc2626]' : '',
          className
        )}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && (
        <p role="alert" className="text-xs font-medium text-[#dc2626]">
          {error}
        </p>
      )}
    </div>
  );
});
