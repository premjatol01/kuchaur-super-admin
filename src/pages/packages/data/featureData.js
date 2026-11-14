export const packageFeatureGroups = [
  {
    group: "QR & Table Ordering",
    features: [
      { id: "qr_menu", name: "Digital QR Menu & Contactless Ordering", description: "Interactive mobile dine-in menu with item customization and instant order placement" },
      { id: "designer_qr", name: "Branded Designer QR Standees", description: "Custom restaurant logo, colors, and premium printable QR standee templates" },
      { id: "sharp_download", name: "High-Res Sharp PNG & ZIP Downloads", description: "Professional 300 DPI print-ready QR codes with instant single and ZIP batch export" },
      { id: "table_sessions", name: "Live Table Sessions & Bill Calculation", description: "Real-time table order tracking, live bill computation, and automated session closing" },
    ],
  },
  {
    group: "Table Service & Operations",
    features: [
      { id: "waiter_request", name: "Request Waiter Handler", description: "Digital guest requests for water refills, bill & pay, extra cutlery, or service captain" },
      { id: "live_orders", name: "Live Kitchen Display & Order Management", description: "Real-time kitchen order tickets (KOT) with instant sound alerts and status updates" },
      { id: "multi_staff", name: "Multi-Staff & Role Access Control", description: "Granular permissions for kitchen staff, waiters, managers, and administrators" },
    ],
  },
  {
    group: "Table Games & Entertainment",
    features: [
      { id: "table_games", name: "Interactive Table Games Hub", description: "Keep diners entertained with Foodie Trivia Showdown, Table Dare & Spin, and Table Tic-Tac-Toe" },
      { id: "trivia_game", name: "Foodie Trivia Showdown", description: "Multiplayer table quiz showdown with countdown timer, scores, and podium" },
      { id: "dare_spin", name: "Table Dare & Spin Wheel", description: "Dynamic spinning wheel for funny dinner dares, selfies, and group icebreakers" },
      { id: "tictactoe", name: "Table Tic-Tac-Toe vs Chef Bot", description: "Foodie 3x3 match (Pizza vs Burger) supporting Pass & Play or intelligent AI Chef Bot" },
    ],
  },
  {
    group: "Marketing, Social & Retention",
    features: [
      { id: "offers_promos", name: "Offers & Promo Code Engine", description: "Create table coupon discounts, percentage cuts, and banner announcements" },
      { id: "social_campaign", name: "Instagram Follow & Win Campaign", description: "Engage diners to follow your official Instagram handle to unlock instant dining discounts" },
      { id: "wifi_sharing", name: "Guest Wi-Fi QR Code Sharing", description: "One-tap secure guest Wi-Fi connection directly from the mobile table portal" },
      { id: "google_review", name: "Google Review Booster", description: "Direct prompt to satisfied diners to leave 5-star Google reviews and elevate ratings" },
      { id: "biz_growth", name: "Biz Growth Hub & Masterclasses", description: "Curated video masterclasses, operational playbooks, and menu engineering guides" },
    ],
  },
  {
    group: "Website, AI & Analytics",
    features: [
      { id: "website", name: "Branded Restaurant Website & Subdomain", description: "Dedicated online presence at yourbrand.tablly.com with menu showcase and inquiries" },
      { id: "ai_prompts", name: "AI Menu Engineering Assistant", description: "AI-driven dish descriptions, high-margin combo suggestions, and marketing prompts" },
      { id: "gst_reports", name: "GST Billing, Taxes & Detailed Reports", description: "Automated GST invoices, revenue breakdown, and exportable order audit trails" },
      { id: "design_requests", name: "Custom Graphic Design Requests", description: "Direct request pipeline for personalized physical table stands and menu graphics" },
    ],
  },
];

export const getAllFeatures = () => {
  return packageFeatureGroups.flatMap((group) => group.features);
};

export const getFeatureById = (id) => {
  if (!id) return null;
  // Match by id or normalize string comparison
  return getAllFeatures().find(
    (f) =>
      f.id.toLowerCase() === id.toLowerCase() ||
      f.name.toLowerCase() === id.toLowerCase() ||
      f.name.toLowerCase().includes(id.toLowerCase())
  );
};
