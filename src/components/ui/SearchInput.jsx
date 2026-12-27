import { Search, X } from "lucide-react";

export default function SearchInput({ value, onChange, placeholder = "Search" }) {
  return (
    <div className="relative">
      <Search size={16} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-9 pl-9 pr-8 rounded-lg border border-theme text-sm text-theme bg-surface transition-[border-color,box-shadow] duration-150 placeholder:text-secondary placeholder:opacity-100 focus:outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-light)]"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 -translate-y-1/2 text-muted hover:text-theme transition-colors"
        >
          <X size={14} strokeWidth={1.5} />
        </button>
      )}
    </div>
  );
}