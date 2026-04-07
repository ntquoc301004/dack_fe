import apiClient from "./apiClient";

export const orderService = {
  createOrder(payload) {
    return apiClient.post("/orders", payload);
  },
  getMyOrders() {
    return apiClient.get("/orders/my");
  },
};