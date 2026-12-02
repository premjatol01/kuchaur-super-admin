import axiosClient from "./axiosClient";

export const getSuperAdminAnalytics = () =>
  axiosClient.get("/super-admin/analytics");
