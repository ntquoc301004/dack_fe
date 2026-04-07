import { formatPrice } from "../utils/format";

export default function ProductCard({ book, onAddToCart, onViewDetail }) {
  return (
    <article className="group rounded-xl border border-gray-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800 card-hover">
      <img
        src={book.thumbnail || book.image || "https://via.placeholder.com/240x320?text=Book"}
        alt={book.title}
        className="aspect-[3/4] w-full rounded-md object-cover"
      />
      <h3 className="mt-3 line-clamp-2 min-h-12 text-sm font-semibold uppercase tracking-wide">{book.title}</h3>
      <p className="mt-2 text-lg font-bold text-red-500">{formatPrice(book.price)}</p>
      <div className="mt-3 flex gap-2">
        <button
          onClick={() => onViewDetail(book)}
          className="w-1/2 rounded-md border border-gray-300 px-2 py-2 text-xs"
          type="button"
        >
          Chi tiết
        </button>
        <button
          onClick={() => onAddToCart(book)}
          className="w-1/2 rounded-md bg-rose-500 px-2 py-2 text-xs text-white"
          type="button"
        >
          Thêm vào giỏ
        </button>
      </div>
    </article>
  );
}
