import apiClient from "./apiClient";

async function tryUpdate(path, payload) {
  try {
    return await apiClient.put(path, payload);
  } catch (error) {
    if (error?.response?.status === 404) return null;
    throw error;
  }
}

export const userService = {
  /**
   * Cập nhật hồ sơ người dùng hiện tại.
   * Backend khác nhau hay dùng các path: /users/me, /users/profile, /auth/profile
   */
  async updateMe(payload) {
    const candidates = ["/users/me", "/users/profile", "/auth/profile"];
    for (const path of candidates) {
      const res = await tryUpdate(path, payload);
      if (res) return res;
    }
    // Nếu backend không hỗ trợ các path phổ biến trên
    return apiClient.put("/users/me", payload);
  },

  async uploadMyAvatar(file) {
    const formData = new FormData();
    formData.append("avatar", file);
    return apiClient.put("/users/me/avatar", formData);
  },
};

