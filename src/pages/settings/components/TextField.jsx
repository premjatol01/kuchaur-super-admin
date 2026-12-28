export default function TextField({ label, error, editing, textarea, maxLength, ...inputProps }) {
  const Component = textarea ? 'textarea' : 'input';

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-medium text-secondary" htmlFor={inputProps.id}>
          {label}
        </label>
        {maxLength ? (
          <span className="text-[11px] font-mono-tabular text-secondary">
            Max {maxLength} chars
          </span>
        ) : null}
      </div>
      <Component
        {...inputProps}
        maxLength={maxLength}
        disabled={!editing}
        rows={textarea ? 3 : undefined}
        className={`mt-1 w-full rounded-lg border px-3 text-sm focus:outline-none focus:ring-2 transition-colors ${
          textarea ? 'py-2' : 'h-9'
        } ${
          error
            ? 'border-rose-500 text-theme bg-surface focus:ring-rose-200 focus:border-rose-500'
            : editing
            ? 'border-theme text-theme bg-surface focus:ring-[var(--color-primary-light)] focus:border-[var(--color-primary)]'
            : 'border-theme text-secondary bg-theme'
        }`}
      />
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}
