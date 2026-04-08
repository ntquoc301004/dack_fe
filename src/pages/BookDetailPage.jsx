import {
  ChevronRight,
  Clock,
  ShoppingCart,
  Star,
  Truck,
  Undo2,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { bookService } from "../services/bookService";
import { useAppStore } from "../store/AppContext";
import { formatPrice } from "../utils/format";

const PLACEHOLDER = "https://via.placeholder.com/400x520?text=Book";

function pickGalleryImages(book) {
  const raw = book?.images;
  if (Array.isArray(raw) && raw.length) {
    return raw.map((x) => (typeof x === "string" ? x : x?.url)).filter(Boolean);
  }
  const main = book?.image || book?.thumbnail;
  return main ? [main] : [PLACEHOLDER];
}

function useCountdown(endIso) {
  const [left, setLeft] = useState(null);
  useEffect(() => {
    if (!endIso) {
      setLeft(null);
      return;
    }
    const end = new Date(endIso).getTime();
    if (Number.isNaN(end)) {
      setLeft(null);
      return;
    }
    const tick = () => {
      const now = Date.now();
      const diff = Math.max(0, end - now);
      setLeft(diff);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endIso]);
  if (left == null) return null;
  const h = Math.floor(left / 3600000);
  const m = Math.floor((left % 3600000) / 60000);
  const s = Math.floor((left % 60000) / 1000);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, loadCart } = useAppStore();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const fetchBook = async () => {
      setLoading(true);
      try {
        const response = await bookService.getBookById(id);
        const payload = response?.data?.data || response?.data || {};
        const b = payload?.book || payload;
        if (!cancelled) {
          setBook(b);
          setActiveImg(0);
          setQty(1);
        }
      } catch {
        toast.error("Không tải được chi tiết sách");
        if (!cancelled) setBook(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchBook();
    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const images = useMemo(() => (book ? pickGalleryImages(book) : []), [book]);
  const mainSrc = images[activeImg] || PLACEHOLDER;

  const stockRaw = book?.stock;
  const stock = Number(stockRaw);
  const stockKnown = stockRaw !== undefined && stockRaw !== null && Number.isFinite(stock);
  const hasStock = stockKnown ? stock > 0 : true;
  const maxQty = stockKnown ? Math.max(0, stock) : 99;

  const originalPrice = book?.originalPrice != null ? Number(book.originalPrice) : null;
  const currentPrice = Number(book?.price ?? 0);
  const discountPct =
    book?.discountPercentage != null
      ? Number(book.discountPercentage)
      : originalPrice && originalPrice > currentPrice
        ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
        : null;

  const flashEnd =
    book?.flashSaleEndTime ||
    book?.flashSaleEnd ||
    book?.saleEndsAt ||
    book?.promotionEndAt ||
    null;
  const countdown = useCountdown(flashEnd);
  const showFlashBar = Boolean(flashEnd && countdown && countdown !== "00:00:00");
  const unitsSold = book?.unitsSold ?? book?.soldCount ?? null;
  const saleProgress =
    unitsSold != null && stockKnown && stock >= 0
      ? Math.min(100, Math.round((unitsSold / (unitsSold + stock + 1)) * 100))
      : 45;

  const category = book?.category;
  const supplierName =
    book?.supplier?.name ||
    book?.supplierName ||
    (typeof category === "object" ? category?.name : null) ||
    "BookMart";

  const rating = Number(book?.rating ?? book?.avgRating ?? 4.5);
  const reviewCount = book?.reviewCount ?? book?.reviewsCount ?? 128;
  const soldDisplay = book?.soldTotal ?? unitsSold ?? "—";

  const coverType = book?.coverType || book?.binding || book?.format || "Bìa mềm";
  const publisher = book?.publisher || "—";
  const author = book?.author || "—";

  const clampQty = useCallback(
    (n) => {
      const v = Math.floor(Number(n) || 1);
      const cap = stockKnown ? Math.max(1, maxQty) : 99;
      return Math.min(Math.max(1, v), cap);
    },
    [maxQty, stockKnown]
  );

  const handleAddCart = async () => {
    if (!book || !hasStock) return;
    setAdding(true);
    try {
      await addToCart(book._id || book.id, clampQty(qty));
    } finally {
      setAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!book || !hasStock) return;
    setAdding(true);
    try {
      await addToCart(book._id || book.id, clampQty(qty));
      navigate("/checkout");
    } catch {
      /* toast handled in context */
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-900">
        <div className="container-main py-12 text-center text-slate-500">Đang tải sách...</div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-900">
        <div className="container-main py-12 text-center">
          <p className="text-slate-600 dark:text-slate-300">Không tìm thấy sách.</p>
          <Link to="/" className="mt-4 inline-block text-rose-600 underline">
            Về trang chủ
          </Link>
        </div>
      </div>
    );
  }

  const visibleThumbs = 4;
  const extraCount = Math.max(0, images.length - visibleThumbs);

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900">
      <div className="container-main pb-12 pt-6">
          <div className="mb-4 text-sm text-slate-500">
            <Link to="/" className="hover:text-rose-600">
              Trang chủ
            </Link>
            <span className="mx-2">/</span>
            <span className="text-slate-800 dark:text-slate-200">{book.title}</span>
          </div>

          <div className="grid gap-8 rounded-2xl bg-white p-5 shadow-sm lg:grid-cols-[minmax(0,420px)_1fr] dark:bg-slate-800">
            {/* Cột trái: gallery + CTA */}
            <div>
              <div className="overflow-hidden rounded-xl border border-slate-100 bg-slate-50 dark:border-slate-700 dark:bg-slate-900">
                <img
                  src={mainSrc}
                  alt={book.title}
                  className="mx-auto aspect-[3/4] max-h-[520px] w-full object-contain"
                  onError={(e) => {
                    e.target.src = PLACEHOLDER;
                  }}
                />
              </div>

              {images.length > 1 && (
                <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                  {images.slice(0, visibleThumbs).map((src, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActiveImg(i)}
                      className={`relative h-16 w-14 shrink-0 overflow-hidden rounded-lg border-2 ${
                        activeImg === i ? "border-rose-500" : "border-transparent opacity-80"
                      }`}
                    >
                      <img src={src} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                  {extraCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveImg(visibleThumbs)}
                      className="relative flex h-16 w-14 shrink-0 items-center justify-center rounded-lg bg-slate-900/70 text-xs font-bold text-white"
                    >
                      +{extraCount}
                    </button>
                  )}
                </div>
              )}

              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled={!hasStock || adding}
                  onClick={handleAddCart}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border-2 border-rose-500 py-3 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-rose-950/30"
                >
                  <ShoppingCart size={18} />
                  Thêm vào giỏ
                </button>
                <button
                  type="button"
                  disabled={!hasStock || adding}
                  onClick={handleBuyNow}
                  className="flex-1 rounded-lg bg-rose-500 py-3 text-sm font-semibold text-white transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Mua ngay
                </button>
              </div>

              <ul className="mt-6 space-y-2 border-t border-slate-100 pt-4 dark:border-slate-700">
                {[
                  { icon: Truck, t: "Thời gian giao hàng", d: "Giao nhanh 2–5 ngày làm việc" },
                  { icon: Undo2, t: "Đổi trả trong 7 ngày", d: "Miễn phí đổi trả nếu lỗi từ nhà sách" },
                  { icon: Users, t: "Mua sỉ / liên hệ", d: "Ưu đãi cho đơn từ 50 cuốn trở lên" },
                ].map((row) => (
                  <li key={row.t}>
                    <button
                      type="button"
                      className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-700/50"
                    >
                      <span className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                        <row.icon size={16} className="text-rose-500" />
                        {row.t}
                      </span>
                      <ChevronRight size={16} className="text-slate-400" />
                    </button>
                    <p className="pl-8 text-xs text-slate-500">{row.d}</p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Cột phải: thông tin */}
            <div>
              <h1 className="text-2xl font-bold leading-snug text-slate-900 dark:text-white md:text-3xl">
                {book.title}
              </h1>

              <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                <div>
                  <span className="text-slate-500">Nhà cung cấp</span>
                  <p className="font-medium text-slate-800 dark:text-slate-100">{supplierName}</p>
                </div>
                <div>
                  <span className="text-slate-500">Tác giả</span>
                  <p className="font-medium text-slate-800 dark:text-slate-100">{author}</p>
                </div>
                <div>
                  <span className="text-slate-500">Nhà xuất bản</span>
                  <p className="font-medium text-slate-800 dark:text-slate-100">{publisher}</p>
                </div>
                <div>
                  <span className="text-slate-500">Hình thức bìa</span>
                  <p className="font-medium text-slate-800 dark:text-slate-100">{coverType}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3 border-b border-slate-100 pb-4 dark:border-slate-700">
                <div className="flex items-center gap-0.5 text-amber-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={18}
                      className={
                        i < Math.min(5, Math.max(0, Math.round(Number(rating) || 0)))
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-300"
                      }
                    />
                  ))}
                </div>
                <span className="text-sm text-slate-600 dark:text-slate-300">
                  {(Number(rating) || 0).toFixed(1)} ({reviewCount} đánh giá)
                </span>
                <span className="text-sm text-slate-400">|</span>
                <span className="text-sm text-slate-600 dark:text-slate-300">Đã bán {soldDisplay}</span>
              </div>

              {showFlashBar && (
                <div className="mt-4 overflow-hidden rounded-lg bg-gradient-to-r from-rose-500 to-orange-500 p-3 text-white">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wide">
                    <span>Flash sale</span>
                    <span className="inline-flex items-center gap-1 rounded bg-black/20 px-2 py-0.5 font-mono text-sm">
                      <Clock size={14} />
                      {countdown}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/30">
                    <div
                      className="h-full rounded-full bg-white transition-all"
                      style={{ width: `${saleProgress}%` }}
                    />
                  </div>
                  {unitsSold != null && (
                    <p className="mt-1 text-xs text-white/90">Đã bán {unitsSold} trong đợt này</p>
                  )}
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-end gap-3">
                <span className="text-3xl font-bold text-rose-600">{formatPrice(currentPrice)}</span>
                {originalPrice != null && originalPrice > currentPrice && (
                  <>
                    <span className="text-lg text-slate-400 line-through">{formatPrice(originalPrice)}</span>
                    {discountPct != null && (
                      <span className="rounded bg-rose-100 px-2 py-0.5 text-sm font-semibold text-rose-700">
                        -{discountPct}%
                      </span>
                    )}
                  </>
                )}
              </div>

              {!hasStock && (
                <p className="mt-2 text-sm font-medium text-amber-600">Tạm hết hàng</p>
              )}

              <div className="mt-6 rounded-lg border border-slate-100 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/50">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                      Thông tin vận chuyển
                    </p>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                      Giao từ kho BookMart • Miễn phí ship đơn từ 300.000đ
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Dự kiến giao: 2–5 ngày làm việc</p>
                  </div>
                  <button type="button" className="shrink-0 text-sm font-medium text-rose-600 hover:underline">
                    Thay đổi
                  </button>
                </div>
              </div>

              <div className="mt-4">
                <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">Ưu đãi</p>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {["Giảm 10k từ 150k", "Freeship đơn 199k", "Tích điểm 2%"].map((t) => (
                    <span
                      key={t}
                      className="whitespace-nowrap rounded border border-dashed border-rose-300 bg-rose-50/80 px-3 py-1.5 text-xs font-medium text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">Phân loại</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="rounded-lg border-2 border-blue-500 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-800 dark:bg-blue-950/40 dark:text-blue-200"
                  >
                    ✓ Bản tiêu chuẩn
                  </button>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-4">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Số lượng</span>
                <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-600">
                  <button
                    type="button"
                    disabled={qty <= 1 || !hasStock}
                    className="px-4 py-2 text-lg disabled:opacity-40"
                    onClick={() => setQty((q) => clampQty(q - 1))}
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={maxQty}
                    value={qty}
                    disabled={!hasStock}
                    onChange={(e) => setQty(clampQty(e.target.value))}
                    className="w-14 border-x border-slate-200 bg-transparent py-2 text-center text-sm outline-none dark:border-slate-600"
                  />
                  <button
                    type="button"
                    disabled={!hasStock || qty >= maxQty}
                    className="px-4 py-2 text-lg disabled:opacity-40"
                    onClick={() => setQty((q) => clampQty(q + 1))}
                  >
                    +
                  </button>
                </div>
                {stockKnown && (
                  <span className="text-sm text-slate-500">Còn {stock} trong kho</span>
                )}
              </div>

              <div className="mt-8 border-t border-slate-100 pt-6 dark:border-slate-700">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Mô tả sách</h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {book.description || "Chưa có mô tả chi tiết cho cuốn sách này."}
                </p>
              </div>
            </div>
          </div>
      </div>
    </div>
  );
}
