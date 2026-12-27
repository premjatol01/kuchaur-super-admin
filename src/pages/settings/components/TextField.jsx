export default function TextField({ label, error, editing, textarea, ...inputProps }) {
  const Component = textarea ? 'textarea' : 'input';

  return (
    <div>
      <label className="text-xs font-medium text-secondary" htmlFor={inputProps.id}>
        {label}
      </label>
      <Component
        {...inputProps}
        disabled={!editing}
        rows={textarea ? 3 : undefined}
        className={`mt-1 w-full rounded-lg border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-light)] focus:border-[var(--color-primary)] ${
          textarea ? 'py-2' : 'h-9'
        } ${
          editing ? 'border-theme text-theme bg-surface' : 'border-theme text-secondary bg-theme'
        }`}
      />
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}
