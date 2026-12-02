interface TimeFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  invalid?: boolean;
  disabled?: boolean;
  endOfDayOption?: boolean;
  endOfDay?: boolean;
  onEndOfDayChange?: (value: boolean) => void;
}

export default function TimeField({
  id,
  label,
  value,
  onChange,
  hint,
  invalid,
  disabled,
  endOfDayOption,
  endOfDay,
  onEndOfDayChange,
}: TimeFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-slate-700">
          {label}
        </label>
        {endOfDayOption && (
          <label className="flex items-center gap-1.5 text-xs text-slate-600">
            <input
              type="checkbox"
              checked={endOfDay ?? false}
              onChange={(e) => onEndOfDayChange?.(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-slate-300 text-sky-600 focus:ring-sky-200"
            />
            End of day (24:00)
          </label>
        )}
      </div>
      <input
        id={id}
        type="time"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={invalid}
        disabled={disabled}
        className={`w-full rounded-lg border bg-white px-3 py-2.5 text-base text-slate-900 shadow-sm outline-none transition focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 ${
          invalid
            ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
            : 'border-slate-300 focus:border-sky-500 focus:ring-sky-200'
        }`}
      />
      {hint && <p className="text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
