import { useCallback, useState } from "react";
import { billingAPI } from "../../../api/billing";
import { useLoad } from "../../../utils/useLoad";
import { rupees, showDate } from "../../../utils/format";
import DataTable from "../../../components/ui/DataTable";
import SearchInput from "../../../components/ui/SearchInput";
import Pagination from "../../restaurants/components/Pagination";
import { methodLabel } from "../data/billingOptions";

export default function PaymentsTab() {
  const [query, setQuery] = useState({ search: "", page: 1, limit: 20 });
  const load = useCallback(() => billingAPI.payments(query), [query]);
  const { data, error, loading, reload } = useLoad(load);
  const search = (text) => setQuery((q) => ({ ...q, search: text, page: 1 }));

  return (
    <div>
      <SearchInput
        value={query.search}
        onChange={(e) => search(e.target.value)}
        onClear={() => search("")}
        placeholder="Search restaurant or reference"
        maxLength={60}
        className="mb-3 sm:max-w-md"
      />
      <DataTable
        rows={data?.data}
        error={error}
        onRetry={reload}
        loading={loading}
        empty="No payments yet"
        columns={[
          { label: "Date", render: (p) => <span className="font-mono-tabular whitespace-nowrap">{showDate(p.receivedAt)}</span> },
          { label: "Restaurant", render: (p) => <span className="font-medium">{p.restaurantName}</span> },
          { label: "Invoice", render: (p) => <span className="font-mono-tabular whitespace-nowrap">{p.number || "-"}</span> },
          { label: "Paid by", render: (p) => methodLabel(p.method) },
          { label: "Reference", render: (p) => <span className="font-mono-tabular text-secondary">{p.reference || "-"}</span> },
          { label: "Amount", right: true, render: (p) => <span className="font-medium font-mono-tabular">{rupees(p.amount)}</span> },
        ]}
      />
      <Pagination
        pagination={query}
        totalItems={data?.pagination.total || 0}
        onPageChange={(page) => setQuery((q) => ({ ...q, page }))}
        onLimitChange={(limit) => setQuery((q) => ({ ...q, limit, page: 1 }))}
        itemName="payments"
      />
    </div>
  );
}
