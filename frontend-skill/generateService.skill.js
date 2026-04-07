const generateService = {
  name: "generateService",
  description:
    "Generate an axios service file with base URL /api/v1 and helper methods for books and categories, with optional Authorization support.",
  execute(input = {}) {
    const fileName = input.fileName || "apiService";
    const baseURL = input.baseURL || "http://localhost:5000/api/v1";

    return `import axios from "axios";

const apiClient = axios.create({
  baseURL: "${baseURL}",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Optional token injector: call setAuthToken(token) after login.
export const setAuthToken = (token) => {
  if (!token) {
    delete apiClient.defaults.headers.common.Authorization;
    return;
  }
  apiClient.defaults.headers.common.Authorization = \`Bearer \${token}\`;
};

export const ${fileName} = {
  getBooks(params = {}) {
    return apiClient.get("/books", { params });
  },

  getCategories(params = {}) {
    return apiClient.get("/categories", { params });
  },
};

export default apiClient;
`;
  },
};

module.exports = generateService;
