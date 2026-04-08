import apiClient from "./apiClient";

/**
 * Đặt hàng từ toàn bộ giỏ hiện tại (server-side).
 * Body chỉ: shippingAddress, paymentMethod.
 */
export const orderService = {
  createOrder(payload) {
    return apiClient.post("/orders", payload);
  },
  getMyOrders() {
    return apiClient.get("/orders/my");
  },
};