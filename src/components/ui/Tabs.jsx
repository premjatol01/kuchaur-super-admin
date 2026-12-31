export default function Tabs({ items, value, onChange }) {
  return (
    <div role="tablist" className="inline-flex max-w-full overflow-x-auto items-center gap-1 bg-surface-raised p-1 rounded-xl border border-theme">
      {items.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={value === id}
          onClick={() => onChange(id)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
            value === id ? "bg-surface text-theme shadow-xs" : "text-secondary hover:text-theme"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
