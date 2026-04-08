import { Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAppStore } from "../store/AppContext";
import { formatPrice } from "../utils/format";

function lineKey(item) {
  return String(item._id || item.cartItemId || item.bookId || "");
}

export default function CartPage() {
  const { cart, loadCart, updateCart, removeFromCart } = useAppStore();
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const selectAllRef = useRef(null);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const lineIdsKey = useMemo(
    () =>
      cart
        .map((i) => lineKey(i))
        .filter(Boolean)
        .sort()
        .join(","),
    [cart]
  );

  useEffect(() => {
    setSelectedIds(new Set(cart.map(lineKey).filter(Boolean)));
  }, [lineIdsKey]);

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
    0
  );

  const count = cart.length;
  const allSelected = count > 0 && selectedIds.size === count;
  const someSelected = selectedIds.size > 0 && selectedIds.size < count;

  useEffect(() => {
    const el = selectAllRef.current;
    if (el) el.indeterminate = someSelected;
  }, [someSelected]);

  const toggleAll = () => {
    if (allSelected) setSelectedIds(new Set());
    else setSelectedIds(new Set(cart.map(lineKey).filter(Boolean)));
  };

  const toggleOne = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const getMaxQty = (item) => {
    if (item.stock != null && Number.isFinite(item.stock) && item.stock >= 0) {
      return item.stock;
    }
    return null;
  };

  const clampQty = (item, qty) => {
    const q = Math.max(1, Math.floor(Number(qty) || 1));
    const max = getMaxQty(item);
    if (max != null) return Math.min(q, max);
    return q;
  };

  const handleQtyChange = async (item, raw) => {
    const id = item.bookId || item._id;
    const next = clampQty(item, raw);
    setUpdatingId(id);
    try {
      await updateCart(id, next);
    } finally {
      setUpdatingId(null);
    }
  };

  const bump = async (item, delta) => {
    const id = item.bookId || item._id;
    const current = Number(item.quantity || 1);
    const max = getMaxQty(item);
    let next = current + delta;
    if (max != null) next = Math.min(Math.max(1, next), max);
    else next = Math.max(1, next);
    setUpdatingId(id);
    try {
      await updateCart(id, next);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="min-h-[60vh] bg-slate-100 py-8 dark:bg-slate-900">
      <div className="container-main max-w-5xl">
          <h1 className="mb-4 text-xl font-bold uppercase tracking-wide text-slate-900 dark:text-slate-100">
            Giỏ hàng ({count} sản phẩm)
          </h1>

          {/* Bulk bar */}
          <div className="mb-3 flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-800 dark:text-slate-200">
              <input
                ref={selectAllRef}
                type="checkbox"
                checked={allSelected}
                onChange={toggleAll}
                className="h-4 w-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500 dark:border-slate-600"
              />
              <span>Chọn tất cả ({count} sản phẩm)</span>
            </label>
            <div className="ml-auto hidden min-w-[200px] flex-1 justify-end gap-8 text-right text-xs font-semibold uppercase tracking-wide text-slate-500 sm:flex">
              <span className="w-28">Số lượng</span>
              <span className="w-32">Thành tiền</span>
              <span className="w-8" aria-hidden />
            </div>
          </div>

          <div className="space-y-3">
            {cart.map((item) => {
              const id = lineKey(item);
              const bookId = item.bookId || item._id;
              const max = getMaxQty(item);
              const busy = updatingId === bookId;
              const outOfStock = max === 0;
              const lineTotal = Number(item.price || 0) * Number(item.quantity || 1);
              const orig = item.originalPrice;
              const checked = id ? selectedIds.has(id) : false;

              return (
                <div
                  key={id || bookId}
                  className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    <div className="flex min-w-0 flex-1 gap-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => id && toggleOne(id)}
                        className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 text-rose-600 focus:ring-rose-500 dark:border-slate-600"
                        aria-label={`Chọn ${item.title}`}
                      />
                      <img
                        src={item.thumbnail || "https://via.placeholder.com/80x112?text=Sách"}
                        alt=""
                        className="h-28 w-20 shrink-0 rounded object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">{item.title}</p>
                        <div className="mt-1 flex flex-wrap items-baseline gap-2">
                          <span className="text-base font-bold text-slate-900 dark:text-slate-100">
                            {formatPrice(item.price)}
                          </span>
                          {orig != null && (
                            <span className="text-sm text-slate-400 line-through">{formatPrice(orig)}</span>
                          )}
                        </div>
                        {max != null && (
                          <p className="mt-1 text-xs text-slate-500">
                            {outOfStock ? "Hết hàng trong kho" : `Tồn kho: ${max}`}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end sm:gap-6">
                      <div className="flex items-center sm:w-36 sm:justify-center">
                        <div className="flex items-center overflow-hidden rounded border border-slate-300 dark:border-slate-600">
                          <button
                            type="button"
                            disabled={busy || outOfStock || Number(item.quantity) <= 1}
                            onClick={() => bump(item, -1)}
                            className="bg-slate-100 px-3 py-2 text-lg leading-none text-slate-700 transition hover:bg-slate-200 disabled:opacity-40 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
                          >
                            −
                          </button>
                          <input
                            type="number"
                            min={1}
                            max={max ?? undefined}
                            value={item.quantity || 1}
                            disabled={busy || outOfStock}
                            onChange={(e) => handleQtyChange(item, e.target.value)}
                            className="w-12 border-x border-slate-300 bg-white py-2 text-center text-sm outline-none dark:border-slate-600 dark:bg-slate-800"
                          />
                          <button
                            type="button"
                            disabled={
                              busy ||
                              outOfStock ||
                              (max != null && Number(item.quantity) >= max)
                            }
                            onClick={() => bump(item, 1)}
                            className="bg-slate-100 px-3 py-2 text-lg leading-none text-slate-700 transition hover:bg-slate-200 disabled:opacity-40 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="flex min-w-[8rem] items-center justify-end gap-4 sm:flex-1">
                        <p className="text-lg font-bold text-rose-600">{formatPrice(lineTotal)}</p>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => removeFromCart(bookId)}
                          className="rounded p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30"
                          aria-label="Xóa khỏi giỏ hàng"
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {!cart.length && (
              <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500 dark:border-slate-600 dark:bg-slate-800">
                Giỏ hàng đang trống.
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-slate-500">Tổng cộng</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{formatPrice(total)}</p>
            </div>
            <Link
              to="/checkout"
              className={`rounded-md bg-rose-600 px-8 py-3 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 ${
                !cart.length ? "pointer-events-none opacity-50" : ""
              }`}
            >
              Thanh toán
            </Link>
          </div>
      </div>
    </div>
  );
}
