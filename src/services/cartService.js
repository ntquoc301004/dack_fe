import apiClient from "./apiClient";

export const cartService = {
  getCart() {
    return apiClient.get("/cart");
  },
  addToCart(payload) {
    return apiClient.post("/cart/add", payload);
  },
  updateCart(payload) {
    return apiClient.put("/cart/update", payload);
  },
  removeFromCart(payload) {
    return apiClient.delete("/cart/remove", { data: payload });
  },
};
