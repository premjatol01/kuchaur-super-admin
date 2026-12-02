import axiosClient from "./axiosClient";

export const getNotifications = (unreadOnly = false) =>
  axiosClient.get(`/notifications${unreadOnly ? "?unreadOnly=true" : ""}`);

export const markNotificationAsRead = (id) =>
  axiosClient.patch(`/notifications/${id}/read`);

export const markAllNotificationsAsRead = () =>
  axiosClient.patch("/notifications/read-all");

export const deleteNotification = (id) =>
  axiosClient.delete(`/notifications/${id}`);
