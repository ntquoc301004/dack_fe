/**
 * Parse API error body for cart stock limits (single line item).
 * @param {object} data - response.data from axios error
 * @returns {string}
 */
export function formatCartStockErrorMessage(data) {
  const msg = data?.message;
  const d = data?.details;
  if (!d || d.bookId == null) return msg || "Có lỗi xảy ra.";
  const title = d.title || "Sách";
  const requested = d.requested;
  const inStock = d.inStock;
  if (requested == null || inStock == null) return msg || "Có lỗi xảy ra.";
  return `Sách «${title}»: bạn chọn ${requested} nhưng chỉ còn ${inStock} trong kho.`;
}

/**
 * Checkout: insufficientItems array from API.
 * @param {object} data - response.data
 * @returns {{ lines: string[], summary: string }}
 */
export function formatOrderInsufficientError(data) {
  const items = data?.details?.insufficientItems;
  const baseMsg = data?.message || "Không đủ hàng trong kho so với số lượng trong giỏ.";
  if (!Array.isArray(items) || !items.length) {
    return { lines: [], summary: baseMsg };
  }
  const lines = items.map((row) => {
    const title = row.title || "Sách";
    const req = row.requested;
    const stock = row.inStock;
    return `«${title}»: trong giỏ ${req}, kho chỉ còn ${stock}.`;
  });
  return { lines, summary: baseMsg };
}
