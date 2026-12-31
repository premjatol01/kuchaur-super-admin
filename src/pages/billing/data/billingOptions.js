export const PAYMENT_METHODS = [
  { value: "upi", label: "UPI" },
  { value: "bank", label: "Bank transfer" },
  { value: "cash", label: "Cash" },
  { value: "other", label: "Other" },
];

export const methodLabel = (method) =>
  method === "razorpay" ? "Razorpay" : PAYMENT_METHODS.find((m) => m.value === method)?.label || method;

/** [tone, label] */
export const invoiceStatus = (invoice) => {
  if (invoice.status === "paid") return ["green", "Paid"];
  if (invoice.status === "void") return ["gray", "Voided"];
  if (invoice.dueAt && new Date(invoice.dueAt) < new Date()) return ["red", "Overdue"];
  return ["amber", "Not paid"];
};
