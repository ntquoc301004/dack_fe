const generateProductCard = {
  name: "generateProductCard",
  description:
    "Generate a reusable React ProductCard component for a bookstore marketplace with image, title, red price, add-to-cart button, and hover effects.",
  execute(input = {}) {
    const componentName = input.componentName || "ProductCard";
    const currency = input.currency || "VND";

    return `import React from "react";

const formatPrice = (value, currency = "${currency}") => {
  if (typeof value !== "number") return "";
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
};

export default function ${componentName}({ product, onAddToCart }) {
  if (!product) return null;

  return (
    <article className="bg-white rounded-lg border border-gray-100 p-3 transition duration-300 hover:shadow-lg hover:scale-105">
      <div className="aspect-[3/4] overflow-hidden rounded-md bg-gray-50">
        <img
          src={product.image || "https://via.placeholder.com/300x400?text=Book"}
          alt={product.title || "Book"}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      </div>

      <h3 className="mt-3 line-clamp-2 min-h-[48px] text-sm font-medium text-gray-800">
        {product.title || "Untitled Book"}
      </h3>

      <p className="mt-2 text-lg font-semibold text-red-600">
        {formatPrice(product.price ?? 0)}
      </p>

      <button
        type="button"
        onClick={() => onAddToCart?.(product)}
        className="mt-3 w-full rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
      >
        Thêm vào giỏ
      </button>
    </article>
  );
}
`;
  },
};

module.exports = generateProductCard;
