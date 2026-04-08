import apiClient from "./apiClient";

async function tryPost(path, payload) {
  try {
    return await apiClient.post(path, payload);
  } catch (error) {
    if (error?.response?.status === 404) return null;
    throw error;
  }
}

async function tryPut(path, payload) {
  try {
    return await apiClient.put(path, payload);
  } catch (error) {
    if (error?.response?.status === 404) return null;
    throw error;
  }
}

async function tryPatch(path, payload) {
  try {
    return await apiClient.patch(path, payload);
  } catch (error) {
    if (error?.response?.status === 404) return null;
    throw error;
  }
}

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
  /** Body: { currentPassword, newPassword } — điều chỉnh path/body nếu backend khác */
  changePassword(payload) {
    return apiClient.put("/auth/password", payload);
  },
  async forgotPassword(payload) {
    const candidates = ["/auth/forgot-password", "/auth/forgot", "/users/forgot-password"];
    for (const path of candidates) {
      const res = await tryPost(path, payload);
      if (res) return res;
    }
    return apiClient.post("/auth/forgot-password", payload);
  },
  async resetPassword(payload) {
    const candidates = ["/auth/reset-password", "/auth/reset", "/users/reset-password"];
    for (const path of candidates) {
      const byPost = await tryPost(path, payload);
      if (byPost) return byPost;
      const byPut = await tryPut(path, payload);
      if (byPut) return byPut;
      const byPatch = await tryPatch(path, payload);
      if (byPatch) return byPatch;
    }
    return apiClient.post("/auth/reset-password", payload);
  },
};