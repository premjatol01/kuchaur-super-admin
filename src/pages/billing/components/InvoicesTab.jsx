import { useCallback, useState } from "react";
import { Plus } from "lucide-react";
import { billingAPI } from "../../../api/billing";
import { useLoad } from "../../../utils/useLoad";
import { rupees, showDate } from "../../../utils/format";
import Button from "../../../components/ui/Button";
import DataTable from "../../../components/ui/DataTable";
import SearchInput from "../../../components/ui/SearchInput";
import Select from "../../../components/ui/Select";
import StatusDot from "../../../components/ui/StatusDot";
import Pagination from "../../restaurants/components/Pagination";
import InvoiceModal from "../modals/InvoiceModal";
import NewInvoiceModal from "../modals/NewInvoiceModal";
import { invoiceStatus } from "../data/billingOptions";

const STATUSES = [
  { value: "", label: "All invoices" },
  { value: "issued", label: "Not paid" },
  { value: "overdue", label: "Overdue" },
  { value: "paid", label: "Paid" },
  { value: "void", label: "Voided" },
];

export default function InvoicesTab({ onChanged }) {
  const [query, setQuery] = useState({ search: "", status: "", page: 1, limit: 20 });
  const [openId, setOpenId] = useState(null);
  const [creating, setCreating] = useState(false);
  const load = useCallback(() => billingAPI.invoices(query), [query]);
  const { data, error, loading, reload } = useLoad(load);

  const filter = (change) => setQuery((q) => ({ ...q, ...change, page: 1 }));
  const changed = () => {
    reload();
    onChanged();
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-3 mb-3">
        <SearchInput
          value={query.search}
          onChange={(e) => filter({ search: e.target.value })}
          onClear={() => filter({ search: "" })}
          placeholder="Search restaurant or invoice number"
          maxLength={60}
          className="flex-1"
        />
        <Select value={query.status} onChange={(status) => filter({ status })} options={STATUSES} className="sm:w-44" aria-label="Status" />
        <Button onClick={() => setCreating(true)}>
          <Plus size={14} strokeWidth={1.5} /> New invoice
        </Button>
      </div>
      <DataTable
        rows={data?.data}
        error={error}
        onRetry={reload}
        loading={loading}
        empty={query.search || query.status ? "No invoices match" : "No invoices yet"}
        columns={[
          { label: "Invoice", render: (i) => <span className="font-medium font-mono-tabular whitespace-nowrap">{i.number}</span> },
          { label: "Restaurant", render: (i) => i.restaurantName },
          { label: "For", render: (i) => <span className="text-secondary">{i.order?.packageName || i.lines[0]?.label}</span> },
          { label: "Issued", render: (i) => <span className="font-mono-tabular whitespace-nowrap">{showDate(i.issuedAt)}</span> },
          { label: "Due", render: (i) => <span className="font-mono-tabular whitespace-nowrap">{showDate(i.dueAt)}</span> },
          {
            label: "Status",
            render: (i) => {
              const [tone, label] = invoiceStatus(i);
              return <StatusDot tone={tone}>{label}</StatusDot>;
            },
          },
          { label: "Total", right: true, render: (i) => <span className="font-medium font-mono-tabular">{rupees(i.total)}</span> },
          { render: (i) => <Button size="sm" variant="ghost" onClick={() => setOpenId(i._id)}>Open</Button> },
        ]}
      />
      <Pagination
        pagination={query}
        totalItems={data?.pagination.total || 0}
        onPageChange={(page) => setQuery((q) => ({ ...q, page }))}
        onLimitChange={(limit) => setQuery((q) => ({ ...q, limit, page: 1 }))}
        itemName="invoices"
      />
      {openId && <InvoiceModal id={openId} onClose={() => setOpenId(null)} onChanged={changed} />}
      {creating && <NewInvoiceModal onClose={() => setCreating(false)} onCreated={changed} />}
    </div>
  );
}
