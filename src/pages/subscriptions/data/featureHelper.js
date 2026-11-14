import { getAllFeatures as getCatalogFeatures } from "../../packages/data/featureData";

export const getAllFeatures = () => getCatalogFeatures();

export const getFeatureById = (id) => {
  const all = getCatalogFeatures();
  return all.find(f => f.id === id) || { id, name: id.replace(/_/g, ' ').toUpperCase(), description: "" };
};

export const getFeaturesByIds = (ids = []) => ids.map(id => getFeatureById(id)).filter(Boolean);

export const getFeaturesByPackageName = (packageName = "") => {
  const name = packageName.toLowerCase();
  const all = getCatalogFeatures();
  if (name.includes("trial") || name.includes("free")) {
    return all;
  }
  if (name.includes("starter")) {
    return all.filter(f => ["qr_menu", "sharp_download", "table_sessions", "waiter_request", "live_orders"].includes(f.id));
  }
  if (name.includes("pro")) {
    return all.filter(f => !["ai_prompts", "gst_reports", "design_requests"].includes(f.id));
  }
  return all;
};