import axiosClient from "./axiosClient";

export const billingAPI = {
  summary: () => axiosClient.get("/billing/summary"),
  invoices: (params) => axiosClient.get("/billing/invoices", { params }),
  invoice: (id) => axiosClient.get(`/billing/invoices/${id}`),
  createInvoice: (data) => axiosClient.post("/billing/invoices", data),
  markPaid: (id, data) => axiosClient.post(`/billing/invoices/${id}/pay`, data),
  voidInvoice: (id, data) => axiosClient.post(`/billing/invoices/${id}/void`, data),
  paymentLink: (id) => axiosClient.post(`/billing/invoices/${id}/link`),
  checkPayment: (id) => axiosClient.post(`/billing/invoices/${id}/check`),
  quote: (data) => axiosClient.post("/billing/quote", data),
  payments: (params) => axiosClient.get("/billing/payments", { params }),
  history: (restaurantId) => axiosClient.get(`/billing/history/${restaurantId}`),
  saveSettings: (data) => axiosClient.put("/billing/settings", data),
  testRazorpay: () => axiosClient.post("/billing/test-razorpay"),
};
