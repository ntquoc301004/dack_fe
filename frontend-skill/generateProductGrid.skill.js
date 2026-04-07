const generateProductGrid = {
  name: "generateProductGrid",
  description:
    "Generate a responsive ProductGrid React component (4-5 columns) that maps product data from API and renders ProductCard items.",
  execute(input = {}) {
    const componentName = input.componentName || "ProductGrid";
    const cardImportPath = input.cardImportPath || "./ProductCard";

    return `import React from "react";
import ProductCard from "${cardImportPath}";

export default function ${componentName}({ products = [], loading = false, onAddToCart }) {
  if (loading) {
    return (
      <section className="mx-auto w-full max-w-7xl px-4 py-6">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {[...Array(10)].map((_, index) => (
            <div key={index} className="h-72 animate-pulse rounded-lg bg-gray-100" />
          ))}
        </div>
      </section>
    );
  }

  if (!products.length) {
    return (
      <section className="mx-auto w-full max-w-7xl px-4 py-8 text-center text-gray-500">
        Chưa có sản phẩm để hiển thị.
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {products.map((product) => (
          <ProductCard
            key={product.id || product._id}
            product={product}
            onAddToCart={onAddToCart}
          />
        ))}
      </div>
    </section>
  );
}
`;
  },
};

module.exports = generateProductGrid;
