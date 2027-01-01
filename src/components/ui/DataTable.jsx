import Button from "./Button";

/** columns: [{ label, render(row), right }] */
export default function DataTable({ columns, rows, rowKey = (r) => r._id, loading, error, onRetry, empty = "Nothing here yet" }) {
  if (error) {
    return (
      <div className="px-5 py-12">
        <p className="text-sm text-theme mb-3">{error}</p>
        {onRetry && <Button variant="secondary" size="sm" loading={loading} onClick={onRetry}>Try again</Button>}
      </div>
    );
  }
  if (!rows) {
    return (
      <div className="px-5 py-4 space-y-3 animate-pulse" aria-label="Loading">
        {[1, 2, 3, 4].map((i) => <div key={i} className="h-10 rounded-lg bg-surface-raised" />)}
      </div>
    );
  }
  return (
    <div className={`overflow-x-auto ${loading ? "opacity-60" : ""}`}>
      <table className="w-full text-left border-collapse">
        <thead className="bg-theme border-b border-theme-faded">
          <tr>
            {columns.map((c, i) => (
              <th key={i} className={`px-4 first:pl-5 py-3 text-xs font-medium text-muted whitespace-nowrap ${c.right ? "text-right" : ""}`}>
                {c.label || <span className="sr-only">Actions</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)} className="border-b border-theme-faded hover:bg-surface-raised/45 transition-colors duration-150">
              {columns.map((c, i) => (
                <td key={i} className={`px-4 first:pl-5 py-3.5 text-sm text-theme align-top ${c.right ? "text-right" : ""}`}>
                  {c.render(row)}
                </td>
              ))}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="px-5 py-12 text-sm text-muted">{empty}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
