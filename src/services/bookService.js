import apiClient from "./apiClient";

export const bookService = {
  getBooks(params = {}) {
    return apiClient.get("/books", { params });
  },
  getBookById(id) {
    return apiClient.get(`/books/${id}`);
  },
};