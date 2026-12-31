import { useState } from "react";
import { billingAPI } from "../../api/billing";
import { useLoad } from "../../utils/useLoad";
import { plural, rupees } from "../../utils/format";
import Button from "../../components/ui/Button";
import Tabs from "../../components/ui/Tabs";
import InvoicesTab from "./components/InvoicesTab";
import PaymentsTab from "./components/PaymentsTab";
import BillingSettingsTab from "./components/BillingSettingsTab";

function Figure({ label, value, note }) {
  return (
    <div className="px-5 py-3 first:pl-0">
      <p className="text-xs text-muted">{label}</p>
      <p className="text-lg font-medium font-mono-tabular text-theme mt-0.5">{value ? rupees(value.amount) : "-"}</p>
      <p className="text-xs text-secondary">{value ? note(value.count) : "\u00a0"}</p>
    </div>
  );
}

const loadSummary = async () => (await billingAPI.summary()).data;
const invoices = (n) => plural(n, "invoice");
const payments = (n) => plural(n, "payment");

export default function BillingPage() {
  const [tab, setTab] = useState("invoices");
  const summary = useLoad(loadSummary);
  const d = summary.data;

  return (
    <div className="space-y-4">
      {summary.error && !d ? (
        <div className="flex items-center gap-3 text-sm text-theme">
          {summary.error}
          <Button size="sm" variant="secondary" onClick={summary.reload}>Try again</Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 lg:divide-x divide-theme-faded">
          <Figure label="Received this month" value={d?.month} note={payments} />
          <Figure label="Received in total" value={d?.all} note={payments} />
          <Figure label="Not paid yet" value={d?.unpaid} note={invoices} />
          <Figure label="Overdue" value={d?.overdue} note={invoices} />
        </div>
      )}

      <Tabs
        value={tab}
        onChange={setTab}
        items={[
          { id: "invoices", label: "Invoices" },
          { id: "payments", label: "Payments" },
          { id: "settings", label: "Settings" },
        ]}
      />

      {tab === "invoices" && <InvoicesTab onChanged={summary.reload} />}
      {tab === "payments" && <PaymentsTab />}
      {tab === "settings" && d && <BillingSettingsTab settings={d.settings} ended={d.ended} onSaved={summary.reload} />}
    </div>
  );
}
