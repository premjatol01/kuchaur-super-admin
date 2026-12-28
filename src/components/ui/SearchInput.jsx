import { useState, useEffect } from "react";
import { Search, X } from "lucide-react";

export default function SearchInput({
  value = "",
  onChange,
  placeholder = "Search",
  maxLength,
  showCount = false,
  error = "",
  className = "",
}) {
  const [limitError, setLimitError] = useState("");
  const strValue = String(value ?? "");

  useEffect(() => {
    if (!maxLength || strValue.length < maxLength) {
      setLimitError("");
    }
  }, [strValue, maxLength]);

  const handleChange = (e) => {
    let val = e.target.value;
    if (typeof maxLength === "number" && maxLength > 0) {
      if (val.length > maxLength) {
        val = val.slice(0, maxLength);
        setLimitError(`Maximum ${maxLength} characters allowed.`);
      } else if (val.length === maxLength) {
        setLimitError(`Maximum ${maxLength} characters reached.`);
      } else {
        setLimitError("");
      }
    }
    onChange?.(val);
  };

  const handleClear = () => {
    setLimitError("");
    onChange?.("");
  };

  const hasCounter = Boolean(showCount && typeof maxLength === "number" && maxLength > 0);
  const count = strValue.length;
  const isNearOrAtLimit = hasCounter && count >= Math.floor(maxLength * 0.85);
  const activeError = error || limitError;

  return (
    <div className={className}>
      <div className="relative">
        <Search size={16} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
        <input
          type="text"
          value={strValue}
          onChange={handleChange}
          placeholder={placeholder}
          className={`w-full h-9 pl-9 ${
            strValue && hasCounter ? "pr-20" : strValue || hasCounter ? "pr-14" : "pr-8"
          } rounded-lg border text-sm text-theme bg-surface transition-[border-color,box-shadow] duration-150 placeholder:text-secondary placeholder:opacity-100 focus:outline-none focus:ring-2 ${
            error
              ? "border-red-400 focus:border-red-500 focus:ring-red-100"
              : limitError
              ? "border-amber-400 focus:border-amber-500 focus:ring-amber-100"
              : "border-theme focus:border-[var(--color-primary)] focus:ring-[var(--color-primary-light)]"
          }`}
        />
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
          {hasCounter && count > 0 && (
            <span
              className={`text-[11px] font-mono-tabular pointer-events-none ${
                limitError || count >= maxLength
                  ? "text-amber-600 font-medium"
                  : isNearOrAtLimit
                  ? "text-amber-500"
                  : "text-muted"
              }`}
            >
              {count}/{maxLength}
            </span>
          )}
          {strValue && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear search"
              className="text-muted hover:text-theme transition-colors cursor-pointer"
            >
              <X size={14} strokeWidth={1.5} />
            </button>
          )}
        </div>
      </div>
      {activeError && (
        <p className={`text-xs mt-1 ${error ? "text-red-500" : "text-amber-600"}`}>
          {activeError}
        </p>
      )}
    </div>
  );
}
