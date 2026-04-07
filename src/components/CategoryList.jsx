export default function CategoryList({ categories = [] }) {
  if (!categories.length) return null;
  const colors = [
    "bg-orange-200 text-orange-700",
    "bg-blue-200 text-blue-700",
    "bg-pink-200 text-pink-700",
    "bg-purple-200 text-purple-700",
    "bg-emerald-200 text-emerald-700",
    "bg-amber-200 text-amber-700",
  ];

  return (
    <section className="container-main mt-8">
      <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-slate-800">
        <h2 className="mb-5 text-2xl font-semibold">Kham pha theo danh muc</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categories.slice(0, 10).map((category, index) => (
            <div
              key={category._id || category.id}
              className={`flex items-center gap-3 rounded-md px-3 py-3 ${colors[index % colors.length]} card-hover`}
            >
              <img
                src={category.icon || "https://via.placeholder.com/80?text=C"}
                alt={category.name}
                className="h-8 w-8 rounded-full border border-white/80 object-cover"
              />
              <p className="line-clamp-1 text-xs font-semibold uppercase tracking-wide">{category.name}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
