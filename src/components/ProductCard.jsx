import { formatPrice } from "../utils/format";

export default function ProductCard({ book, onAddToCart, onViewDetail }) {
  const oldPrice = Number(book?.originalPrice || book?.listPrice || 0);
  const price = Number(book?.price || 0);
  const hasDiscount = oldPrice > price;
  const bookCategory =
    book?.category?.name || book?.categoryId?.name || book?.categoryName || "Danh mục khác";

  return (
    <article
      className="group cursor-pointer rounded-xl border border-slate-200 bg-white p-2.5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-800 card-hover"
      onClick={() => onViewDetail(book)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onViewDetail(book);
      }}
      role="button"
      tabIndex={0}
    >
      <img
        src={book.thumbnail || book.image || "https://via.placeholder.com/240x320?text=Book"}
        alt={book.title}
        className="aspect-[3/4] w-full rounded-md object-cover"
      />
      <p className="mt-2 text-[10px] uppercase tracking-wide text-slate-400">{bookCategory}</p>
      <h3 className="mt-1 line-clamp-2 min-h-10 text-sm font-semibold">{book.title}</h3>
      <div className="mt-2 flex items-end gap-2">
        <p className="text-base font-bold text-emerald-600">{formatPrice(price)}</p>
        {hasDiscount && <p className="text-[11px] text-slate-400 line-through">{formatPrice(oldPrice)}</p>}
      </div>
      <p className="mt-1 text-[10px] text-slate-400">Đã bán 0 cuốn</p>
      <div className="mt-3 flex gap-2">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onViewDetail(book);
          }}
          className="w-1/2 rounded-full bg-emerald-600 px-2 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-700"
          type="button"
        >
          Mua ngay
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onAddToCart(book);
          }}
          className="w-1/2 rounded-full border border-slate-300 px-2 py-1.5 text-[11px] hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-700"
          type="button"
        >
          Thêm vào giỏ
        </button>
      </div>
    </article>
  );
}
