const generateCategoryList = {
  name: "generateCategoryList",
  description:
    "Generate a responsive category list React component in icon/grid style for bookstore marketplace pages.",
  execute(input = {}) {
    const componentName = input.componentName || "CategoryList";

    return `import React from "react";

export default function ${componentName}({ categories = [] }) {
  if (!categories.length) return null;

  return (
    <section className="mx-auto mt-4 w-full max-w-7xl px-4">
      <div className="rounded-xl bg-white p-4">
        <h2 className="mb-4 text-lg font-semibold text-gray-800">Danh mục nổi bật</h2>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
          {categories.map((category) => (
            <button
              key={category.id || category._id}
              type="button"
              className="flex flex-col items-center rounded-lg border border-gray-100 p-3 transition hover:shadow-lg hover:scale-105"
            >
              <img
                src={category.icon || "https://via.placeholder.com/80?text=Category"}
                alt={category.name || "Category"}
                className="h-12 w-12 rounded-full object-cover"
                loading="lazy"
              />
              <span className="mt-2 line-clamp-2 text-center text-xs text-gray-700">
                {category.name}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
`;
  },
};

module.exports = generateCategoryList;
