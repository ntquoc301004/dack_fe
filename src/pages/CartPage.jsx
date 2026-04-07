import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useAppStore } from "../store/AppContext";
import { formatPrice } from "../utils/format";

export default function CartPage() {
  const { cart, loadCart, updateCart, removeFromCart } = useAppStore();

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const total = cart.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1), 0);

  return (
    <section className="container-main py-8">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Gio hang cua ban</h1>
        <p className="text-sm text-slate-500">{cart.length} san pham</p>
      </div>
      <div className="space-y-3">
        {cart.map((item) => (
          <div key={item._id || item.bookId} className="flex items-center justify-between rounded-lg border bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-center gap-3">
              <img
                src={item.thumbnail || "https://via.placeholder.com/48x64?text=B"}
                alt={item.title}
                className="h-12 w-9 rounded object-cover"
              />
              <p className="font-medium">{item.title}</p>
            </div>
            <div>
              <p className="text-red-600">{formatPrice(item.price)}</p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                value={item.quantity || 1}
                onChange={(e) => updateCart(item.bookId || item._id, Number(e.target.value))}
                className="w-16 rounded border px-2 py-1"
              />
              <button className="rounded border px-3 py-1" onClick={() => removeFromCart(item.bookId || item._id)}>
                Xóa
              </button>
            </div>
          </div>
        ))}
        {!cart.length && <p className="text-sm text-slate-500">Giỏ hàng đang trống.</p>}
      </div>

      <div className="mt-5 flex items-center justify-between rounded-lg bg-white p-4 shadow-sm dark:bg-slate-800">
        <p className="text-lg font-semibold">Tổng: {formatPrice(total)}</p>
        <Link to="/checkout" className="rounded bg-blue-600 px-4 py-2 text-white">
          Thanh toán
        </Link>
      </div>
    </section>
  );
}
