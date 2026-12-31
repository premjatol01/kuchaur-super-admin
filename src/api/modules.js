import axiosClient from "./axiosClient";

export const modulesAPI = {
  list: () => axiosClient.get("/modules"),
  update: (key, data) => axiosClient.patch(`/modules/${key}`, data),
  forRestaurant: (id) => axiosClient.get(`/modules/restaurants/${id}`),
  setException: (id, key, data) => axiosClient.put(`/modules/restaurants/${id}/${key}`, data),
  removeException: (id, key) => axiosClient.delete(`/modules/restaurants/${id}/${key}`),
};
