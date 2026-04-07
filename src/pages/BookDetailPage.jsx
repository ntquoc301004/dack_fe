import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { bookService } from "../services/bookService";
import { useAppStore } from "../store/AppContext";
import { formatPrice } from "../utils/format";

export default function BookDetailPage() {
  const { id } = useParams();
  const { addToCart } = useAppStore();
  const [book, setBook] = useState(null);

  useEffect(() => {
    const fetchBook = async () => {
      try {
        const response = await bookService.getBookById(id);
        const payload = response?.data?.data || response?.data || {};
        setBook(payload?.book || payload);
      } catch {
        toast.error("Không tải được chi tiết sách");
      }
    };
    fetchBook();
  }, [id]);

  if (!book) return <div className="container-main py-8">Đang tải...</div>;

  return (
    <section className="container-main py-8">
      <div className="grid gap-5 rounded-xl bg-white p-5 md:grid-cols-2 dark:bg-slate-800">
        <img src={book.image || book.thumbnail || "https://via.placeholder.com/400x520"} alt={book.title} className="w-full rounded-lg" />
        <div>
          <h1 className="text-2xl font-bold">{book.title}</h1>
          <p className="mt-3 text-2xl font-bold text-red-600">{formatPrice(book.price)}</p>
          <p className="mt-4 text-sm text-gray-600 dark:text-gray-300">{book.description || "Chưa có mô tả."}</p>
          <button
            type="button"
            onClick={() => addToCart(book._id || book.id, 1)}
            className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-white"
          >
            Thêm vào giỏ
          </button>
        </div>
      </div>
    </section>
  );
}
