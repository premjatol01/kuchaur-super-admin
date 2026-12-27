import { Save, Loader2, RotateCcw } from 'lucide-react';

export default function SaveChangesBar({ onCancel, onSave, isSaving, isDirty = true }) {
  return (
    <div className="sticky bottom-4 z-30 flex items-center justify-between gap-3 rounded-xl border border-theme-faded bg-surface shadow-[0_8px_24px_rgba(0,0,0,0.08)] px-4 py-3">
      <div className="text-xs text-secondary hidden sm:flex items-center gap-2">
        <span className={`w-1.5 h-1.5 rounded-full ${isDirty ? 'bg-amber-500' : 'bg-[#16a34a]'}`} />
        <span>{isDirty ? 'Unsaved changes' : 'All settings saved'}</span>
      </div>

      <div className="flex items-center gap-2 ml-auto">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving || !isDirty}
          className="inline-flex items-center gap-1.5 rounded-lg border border-theme bg-surface px-3.5 h-9 text-xs font-medium text-theme hover:bg-surface-raised transition-colors duration-150 disabled:opacity-40 cursor-pointer"
        >
          <RotateCcw size={14} strokeWidth={1.5} />
          Reset
        </button>
        <button
          type="submit"
          onClick={onSave}
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 h-9 text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] hover:bg-[var(--color-primary-hover)] transition-colors duration-150 disabled:opacity-60 cursor-pointer"
        >
          {isSaving ? (
            <>
              <Loader2 size={14} strokeWidth={1.5} className="animate-spin" /> Saving
            </>
          ) : (
            <>
              <Save size={14} strokeWidth={1.5} /> Save changes
            </>
          )}
        </button>
      </div>
    </div>
  );
}
