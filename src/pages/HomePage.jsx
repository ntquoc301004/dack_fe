import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Banner from "../components/Banner";
import CategoryList from "../components/CategoryList";
import Navbar from "../components/Navbar";
import Pagination from "../components/Pagination";
import ProductGrid from "../components/ProductGrid";
import useDebounce from "../hooks/useDebounce";
import MainLayout from "../layouts/MainLayout";
import { useAppStore } from "../store/AppContext";

export default function HomePage() {
  const { books, categories, cart, darkMode, toggleDarkMode, loadBooks, loadCategories, addToCart } =
    useAppStore();
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const debouncedKeyword = useDebounce(keyword, 450);
  const cartCount = cart.reduce((sum, item) => sum + Number(item.quantity || 1), 0);
  const topBooks = books.slice(0, 8);
  const popularBooks = books.slice(8, 14);
  const childrenBooks = books.slice(14, 22);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setLoading(true);
        await loadBooks({ keyword: debouncedKeyword, page, limit: 20 });
      } catch {
        toast.error("Không tải được danh sách sách");
      } finally {
        setLoading(false);
      }
    };
    fetchBooks();
  }, [debouncedKeyword, page, loadBooks]);

  return (
    <MainLayout>
      <Navbar
        keyword={keyword}
        onKeywordChange={setKeyword}
        cartCount={cartCount}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
      />
      <Banner keyword={keyword} onKeywordChange={setKeyword} />
      <section className="container-main relative z-20 -mt-16">
        <div className="grid grid-cols-2 gap-4 rounded-2xl bg-white p-4 shadow-2xl md:grid-cols-4 dark:bg-slate-800">
          {books.slice(0, 4).map((book) => (
            <div key={book._id || book.id} className="card-hover cursor-pointer" onClick={() => addToCart(book._id || book.id, 1)}>
              <img
                src={book.thumbnail || book.image || "https://via.placeholder.com/220x280?text=Book"}
                alt={book.title}
                className="aspect-[3/4] w-full rounded-md object-cover"
              />
              <p className="mt-2 line-clamp-1 text-xs font-semibold uppercase">{book.title}</p>
            </div>
          ))}
        </div>
      </section>
      <CategoryList categories={categories} />

      <section className="container-main mt-8 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-slate-800">
          <h2 className="mb-4 text-2xl font-semibold">Sach noi bat</h2>
          <ProductGrid
            books={topBooks}
            loading={loading}
            onAddToCart={(book) => addToCart(book._id || book.id, 1)}
          />
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-slate-800">
          <h2 className="mb-4 text-2xl font-semibold">Goi y cho ban</h2>
          <div className="grid grid-cols-2 gap-3">
            {popularBooks.map((book) => (
              <div key={book._id || book.id} className="overflow-hidden rounded-lg border border-slate-100 card-hover dark:border-slate-700">
                <img
                  src={book.thumbnail || book.image || "https://via.placeholder.com/180x220?text=Book"}
                  alt={book.title}
                  className="h-40 w-full object-cover"
                />
                <div className="p-2">
                  <p className="line-clamp-1 text-xs font-semibold">{book.title}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-main mt-8 rounded-2xl bg-white p-5 shadow-sm dark:bg-slate-800">
        <h2 className="mb-4 text-2xl font-semibold">Sach danh cho thieu nhi</h2>
        <ProductGrid
          books={childrenBooks}
          loading={loading}
          onAddToCart={(book) => addToCart(book._id || book.id, 1)}
        />
      </section>

      <section className="container-main mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-slate-800">
          <h2 className="mb-4 text-2xl font-semibold">Top sach ban chay</h2>
          <div className="space-y-3">
            {books.slice(0, 6).map((book) => (
              <div key={book._id || book.id} className="flex items-center gap-3">
                <img
                  src={book.thumbnail || book.image || "https://via.placeholder.com/64x80?text=B"}
                  alt={book.title}
                  className="h-14 w-11 rounded object-cover"
                />
                <div>
                  <p className="line-clamp-1 text-sm font-semibold">{book.title}</p>
                  <p className="text-xs text-red-500">{book.author || "Unknown author"}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl bg-[#f8ecf8] p-5 shadow-sm dark:bg-slate-800">
          <h2 className="mb-4 text-2xl font-semibold">Tac gia noi bat</h2>
          <div className="space-y-3">
            {["Edgar Allan Poe", "Jane Austen", "William Shakespeare"].map((name, idx) => (
              <div key={name} className="flex items-center gap-3 rounded-lg bg-white p-3 dark:bg-slate-700">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-200 font-semibold text-rose-700">
                  {idx + 1}
                </div>
                <p className="text-sm font-medium">{name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-main mt-8 rounded-2xl bg-white p-5 shadow-sm dark:bg-slate-800">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Tat ca sach</h2>
          <p className="text-sm text-slate-500">Tim thay {books.length} san pham</p>
        </div>
        <ProductGrid
          books={books}
          loading={loading}
          onAddToCart={(book) => addToCart(book._id || book.id, 1)}
        />
      </section>
      <Pagination page={page} onPageChange={setPage} disablePrev={page === 1} disableNext={books.length < 20} />
    </MainLayout>
  );
}
