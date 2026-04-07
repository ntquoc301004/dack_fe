const generateNavbar = {
  name: "generateNavbar",
  description:
    "Generate a marketplace-style Navbar React component with logo, search bar, cart icon, and user icon for bookstore websites.",
  execute(input = {}) {
    const componentName = input.componentName || "Navbar";
    const logoText = input.logoText || "BookStore";

    return `import React from "react";
import { ShoppingCart, User, Search } from "lucide-react";

export default function ${componentName}({ keyword = "", onSearchChange, onSearchSubmit }) {
  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white">
      <div className="mx-auto flex w-full max-w-7xl items-center gap-3 px-4 py-3">
        <a href="/" className="shrink-0 text-xl font-bold text-blue-600">
          ${logoText}
        </a>

        <form
          className="flex flex-1 items-center rounded-lg border border-gray-200 px-3 py-2"
          onSubmit={(event) => {
            event.preventDefault();
            onSearchSubmit?.(keyword);
          }}
        >
          <Search size={18} className="text-gray-400" />
          <input
            value={keyword}
            onChange={(event) => onSearchChange?.(event.target.value)}
            placeholder="Tìm sách, tác giả, nhà xuất bản..."
            className="ml-2 w-full border-none bg-transparent text-sm outline-none"
          />
        </form>

        <button
          type="button"
          className="rounded-full p-2 text-gray-700 transition hover:shadow-lg hover:scale-105"
          aria-label="Giỏ hàng"
        >
          <ShoppingCart size={20} />
        </button>

        <button
          type="button"
          className="rounded-full p-2 text-gray-700 transition hover:shadow-lg hover:scale-105"
          aria-label="Tài khoản"
        >
          <User size={20} />
        </button>
      </div>
    </header>
  );
}
`;
  },
};

module.exports = generateNavbar;
