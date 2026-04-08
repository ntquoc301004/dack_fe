export default function CategorySidebar({ categories = [], selectedCategoryId, onPickCategory }) {
  return (
    <aside className="overflow-hidden rounded-xl border bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <div className="border-b bg-slate-50 px-4 py-3 text-sm font-semibold dark:border-slate-700 dark:bg-slate-900/40">
        Danh mục sản phẩm
      </div>
      <div className="max-h-[460px] overflow-auto py-1">
        {categories.map((category) => (
          <button
            key={category._id || category.id}
            type="button"
            onClick={() => onPickCategory?.(category)}
            className={`flex w-full items-center justify-between px-4 py-2 text-left text-sm ${
              selectedCategoryId === (category._id || category.id)
                ? "bg-rose-50 font-semibold text-rose-700 dark:bg-rose-950/30 dark:text-rose-300"
                : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700/60"
            }`}
          >
            <span className="line-clamp-1">{category.name}</span>
            <span className="text-slate-400">{">"}</span>
          </button>
        ))}
        {!categories.length && (
          <div className="px-4 py-4 text-sm text-slate-500">Chưa có danh mục.</div>
        )}
      </div>
    </aside>
  );
}

