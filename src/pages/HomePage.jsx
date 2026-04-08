import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import CategorySidebar from "../components/CategorySidebar";
import Pagination from "../components/Pagination";
import ProductGrid from "../components/ProductGrid";
import useDebounce from "../hooks/useDebounce";
import { useAppStore } from "../store/AppContext";
import { formatPrice } from "../utils/format";

export default function HomePage() {
  const { books, categories, loadBooks, loadCategories, addToCart } = useAppStore();
  const [keyword, setKeyword] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const debouncedKeyword = useDebounce(keyword, 450);

  const filteredBooks = useMemo(() => {
    if (!selectedCategory) return books;
    const name = String(selectedCategory?.name || "").toLowerCase();
    return books.filter((b) =>
      String(b?.category?.name || b?.categoryId?.name || b?.categoryName || "")
        .toLowerCase()
        .includes(name)
    );
  }, [books, selectedCategory]);

  const displayBooks = useMemo(() => {
    const cloned = [...filteredBooks];
    if (sort === "price_asc") cloned.sort((a, b) => Number(a?.price || 0) - Number(b?.price || 0));
    if (sort === "price_desc") cloned.sort((a, b) => Number(b?.price || 0) - Number(a?.price || 0));
    return cloned;
  }, [filteredBooks, sort]);

  const heroBook = displayBooks[0] || books[0] || null;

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
    <main className="container-main space-y-4 py-6">
      <div className="grid gap-4 lg:grid-cols-[270px_1fr]">
        <CategorySidebar
          categories={categories}
          selectedCategoryId={selectedCategory?._id || selectedCategory?.id}
          onPickCategory={(cat) => {
            setSelectedCategory(cat);
            setPage(1);
          }}
        />
        <div className="space-y-4">
          <section className="grid gap-3 xl:grid-cols-[1fr_200px]">
            <div className="relative overflow-hidden rounded-xl border bg-slate-900 shadow-sm dark:border-slate-700">
              <img
                src={
                  heroBook?.thumbnail ||
                  heroBook?.image ||
                  "https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=1600&auto=format&fit=crop"
                }
                alt={heroBook?.title || "hero"}
                className="h-[280px] w-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/10 p-5 text-white">
                <p className="text-xs uppercase tracking-[0.2em] text-white/70">Sách bán chạy</p>
                <h2 className="mt-3 max-w-lg text-3xl font-extrabold uppercase leading-tight">
                  {heroBook?.title || "Bộ sưu tập tri thức mỗi ngày"}
                </h2>
                <p className="mt-2 text-sm text-white/80">Khám phá thêm ưu đãi độc quyền hôm nay.</p>
                <button
                  type="button"
                  onClick={() => heroBook && addToCart(heroBook._id || heroBook.id, 1)}
                  className="mt-4 rounded-full bg-emerald-500 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-600"
                >
                  Mua ngay
                </button>
              </div>
            </div>

            <div className="rounded-xl border bg-white p-2 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              {heroBook ? (
                <div>
                  <div className="relative">
                    <img
                      src={heroBook.thumbnail || heroBook.image || "https://via.placeholder.com/240x320?text=Book"}
                      alt={heroBook.title}
                      className="aspect-[3/4] w-full rounded-lg object-cover"
                    />
                    <span className="absolute left-2 top-2 rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-semibold text-white">
                      Ưu đãi
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-1 text-sm font-semibold">{heroBook.title}</p>
                  <p className="text-base font-bold text-emerald-600">{formatPrice(heroBook.price)}</p>
                  <button
                    type="button"
                    onClick={() => addToCart(heroBook._id || heroBook.id, 1)}
                    className="mt-2 w-full rounded-full bg-emerald-600 py-1.5 text-[11px] font-semibold text-white"
                  >
                    Mua hàng
                  </button>
                  <button
                    type="button"
                    onClick={() => addToCart(heroBook._id || heroBook.id, 1)}
                    className="mt-2 w-full rounded-full border border-slate-300 py-1.5 text-[11px] dark:border-slate-600"
                  >
                    Thêm vào giỏ
                  </button>
                </div>
              ) : (
                <p className="p-3 text-sm text-slate-500">Chưa có sách nổi bật.</p>
              )}
            </div>
          </section>

          <section className="grid gap-3 rounded-xl border bg-white p-3 shadow-sm sm:grid-cols-3 dark:border-slate-700 dark:bg-slate-800">
            {[
              { title: "Miễn phí giao hàng", sub: "Đơn từ 200.000đ (nội hạt)" },
              { title: "Chăm sóc khách hàng", sub: "Hỗ trợ 24/7 qua hotline & email" },
              { title: "Tích điểm thành viên", sub: "Đổi voucher cho đơn tiếp theo" },
            ].map((item) => (
              <div key={item.title} className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-900/40">
                <p className="text-sm font-semibold">{item.title}</p>
                <p className="text-xs text-slate-500">{item.sub}</p>
              </div>
            ))}
          </section>

          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: "Khoa học", sub: "Truyện tranh khoa học - xem ngay", tone: "bg-gradient-to-r from-teal-400 to-emerald-700" },
              { title: "Tiểu thuyết", sub: "Truyện ngôn tình - xem ngay", tone: "bg-gradient-to-r from-slate-700 to-slate-900" },
              { title: "Truyện tranh", sub: "Truyện cười vui - xem ngay", tone: "bg-gradient-to-r from-amber-500 to-orange-700" },
              { title: "Kinh tế", sub: "Sách kỹ năng - xem ngay", tone: "bg-gradient-to-r from-indigo-500 to-violet-700" },
            ].map((p) => (
              <div key={p.title} className={`rounded-lg ${p.tone} p-4 text-white shadow-sm`}>
                <p className="text-sm font-semibold">{p.title}</p>
                <p className="mt-1 text-xs text-white/90">{p.sub}</p>
                <button
                  type="button"
                  className="mt-3 rounded bg-white/15 px-3 py-1.5 text-xs font-semibold hover:bg-white/25"
                >
                  Xem ngay
                </button>
              </div>
            ))}
          </section>

          <section className="rounded-xl border bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-bold">
                  {selectedCategory ? `Danh mục: ${selectedCategory.name}` : "Phổ biến nhất"}
                </h2>
                <p className="text-xs text-slate-500">
                  {selectedCategory
                    ? `Hiển thị ${displayBooks.length} sản phẩm`
                    : `Tìm thấy ${books.length} sản phẩm`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  value={keyword}
                  onChange={(e) => {
                    setKeyword(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Tìm nhanh theo tên sách..."
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-rose-500 dark:border-slate-600 dark:bg-slate-900"
                />
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900"
                >
                  <option value="newest">Mới nhất</option>
                  <option value="price_asc">Giá tăng dần</option>
                  <option value="price_desc">Giá giảm dần</option>
                </select>
                {selectedCategory && (
                  <button
                    type="button"
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600"
                    onClick={() => setSelectedCategory(null)}
                  >
                    Bỏ lọc
                  </button>
                )}
              </div>
            </div>
            <ProductGrid
              books={displayBooks}
              loading={loading}
              onAddToCart={(book) => addToCart(book._id || book.id, 1)}
            />
          </section>

          <Pagination
            page={page}
            onPageChange={setPage}
            disablePrev={page === 1}
            disableNext={books.length < 20}
          />
        </div>
      </div>
    </main>
  );
}
