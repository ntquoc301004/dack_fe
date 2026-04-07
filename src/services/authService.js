import apiClient from "./apiClient";

export const authService = {
  login(payload) {
    return apiClient.post("/auth/login", payload);
  },
  register(payload) {
    return apiClient.post("/auth/register", payload);
  },
  profile() {
    return apiClient.get("/auth/profile");
  },
};