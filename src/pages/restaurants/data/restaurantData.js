export const initialRestaurants = [];

export const subscriptionPackages = [
  {
    value: "1 Month Free Trial",
    label: "1 Month Free Trial",
    name: "1 Month Free Trial",
    maxTables: 15,
    pricing: [
      { duration: "free_trial", durationDays: 30, durationDisplay: "1 Month Free Trial (30 Days)", price: 0, isPopular: true },
    ],
  },
  {
    value: "Starter Plan",
    label: "Starter Plan",
    name: "Starter Plan",
    maxTables: 10,
    pricing: [
      { duration: "3_months", durationDays: 90, durationDisplay: "3 Months (90 Days)", price: 1497 },
      { duration: "6_months", durationDays: 180, durationDisplay: "6 Months (180 Days)", price: 2699 },
      { duration: "12_months", durationDays: 365, durationDisplay: "12 Months (1 Year)", price: 4999, isPopular: true },
    ],
  },
  {
    value: "Pro Growth Plan",
    label: "Pro Growth Plan",
    name: "Pro Growth Plan",
    maxTables: 35,
    pricing: [
      { duration: "3_months", durationDays: 90, durationDisplay: "3 Months (90 Days)", price: 4497 },
      { duration: "6_months", durationDays: 180, durationDisplay: "6 Months (180 Days)", price: 8099 },
      { duration: "12_months", durationDays: 365, durationDisplay: "12 Months (1 Year)", price: 14990, isPopular: true },
    ],
  },
  {
    value: "Enterprise Plan",
    label: "Enterprise Plan",
    name: "Enterprise Plan",
    maxTables: 100,
    pricing: [
      { duration: "3_months", durationDays: 90, durationDisplay: "3 Months (90 Days)", price: 10497 },
      { duration: "6_months", durationDays: 180, durationDisplay: "6 Months (180 Days)", price: 18899 },
      { duration: "12_months", durationDays: 365, durationDisplay: "12 Months (1 Year)", price: 34990, isPopular: true },
    ],
  },
];

export const platformFeatures = [
  { id: "qr_menu", name: "Digital QR Menu", enabled: true },
  { id: "designer_qr", name: "Designer QR", enabled: true },
  { id: "website", name: "Restaurant Website", enabled: true },
  { id: "table_games", name: "Table Games", enabled: true },
  { id: "offers_promos", name: "Offers & Promos", enabled: true },
  { id: "google_review", name: "Google Review", enabled: true },
  { id: "multi_staff", name: "Staff & RBAC", enabled: true },
  { id: "gst_reports", name: "GST & Reports", enabled: true },
];
