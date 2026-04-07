export const formatPrice = (value) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const COMMON_LIST_KEYS = [
  "items",
  "results",
  "rows",
  "docs",
  "books",
  "categories",
  "cart",
  "cartItems",
  "orders",
  "list",
];

export const normalizeList = (response, preferredKeys = []) => {
  const data = response?.data;
  if (!data) return [];
  if (Array.isArray(data)) return data;

  const nestedData = data?.data;
  if (Array.isArray(nestedData)) return nestedData;

  const source = nestedData && typeof nestedData === "object" ? nestedData : data;
  const keys = [...preferredKeys, ...COMMON_LIST_KEYS];

  for (const key of keys) {
    if (Array.isArray(source?.[key])) return source[key];
  }

  return [];
};
