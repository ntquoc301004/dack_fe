import apiClient from "./apiClient";

export const adminService = {
  async getDashboard() {
    try {
      return await apiClient.get("/dashboard");
    } catch (error) {
      if (error?.response?.status === 404) {
        return apiClient.get("/admin/dashboard");
      }
      throw error;
    }
  },

  getBooks() {
    return apiClient.get("/books");
  },
  async getBook(id) {
    try {
      return await apiClient.get(`/books/${id}`);
    } catch (error) {
      if (error?.response?.status === 404) {
        return apiClient.get(`/admin/books/${id}`);
      }
      throw error;
    }
  },
  createBook(payload) {
    return apiClient.post("/books", payload);
  },
  updateBook(id, payload) {
    return apiClient.put(`/books/${id}`, payload);
  },
  deleteBook(id) {
    return apiClient.delete(`/books/${id}`);
  },

  getCategories() {
    return apiClient.get("/categories");
  },
  createCategory(payload) {
    return apiClient.post("/categories", payload);
  },
  updateCategory(id, payload) {
    return apiClient.put(`/categories/${id}`, payload);
  },
  deleteCategory(id) {
    return apiClient.delete(`/categories/${id}`);
  },

  getUsers() {
    return apiClient.get("/users");
  },
  deleteUser(id) {
    return apiClient.delete(`/users/${id}`);
  },
  lockUser(id) {
    return apiClient.put(`/users/${id}/lock`);
  },
  unlockUser(id) {
    return apiClient.put(`/users/${id}/unlock`);
  },

  getOrders() {
    return apiClient.get("/orders");
  },
  updateOrderStatus(id, payload) {
    return apiClient.put(`/orders/${id}/status`, payload);
  },
};
