import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { orderService } from "../services/orderService";
import { useAppStore } from "../store/AppContext";
import { formatPrice } from "../utils/format";

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, loadCart } = useAppStore();
  const [submitting, setSubmitting] = useState(false);
  const [shipping, setShipping] = useState({
    fullName: "",
    phone: "",
    address: "",
    note: "",
    paymentMethod: "cod",
  });
  const total = cart.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1), 0);
  const shippingFee = useMemo(() => (total > 300000 ? 0 : 25000), [total]);
  const grandTotal = total + shippingFee;

  const handleCheckout = async () => {
    if (!shipping.fullName || !shipping.phone || !shipping.address) {
      toast.error("Vui long dien day du thong tin giao hang");
      return;
    }
    try {
      setSubmitting(true);
      await orderService.createOrder({ items: cart, shippingInfo: shipping, paymentMethod: shipping.paymentMethod });
      toast.success("Đặt hàng thành công");
      await loadCart();
      navigate("/orders");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Dat hang that bai");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="container-main py-8">
      <h1 className="mb-4 text-2xl font-bold">Thanh toan</h1>
      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-xl bg-white p-5 shadow-sm dark:bg-slate-800">
          <h2 className="mb-3 text-lg font-semibold">Thong tin giao hang</h2>
          <div className="grid gap-3">
            <input className="rounded border p-2" placeholder="Ho ten nguoi nhan" value={shipping.fullName} onChange={(e) => setShipping((p) => ({ ...p, fullName: e.target.value }))} />
            <input className="rounded border p-2" placeholder="So dien thoai" value={shipping.phone} onChange={(e) => setShipping((p) => ({ ...p, phone: e.target.value }))} />
            <input className="rounded border p-2" placeholder="Dia chi giao hang" value={shipping.address} onChange={(e) => setShipping((p) => ({ ...p, address: e.target.value }))} />
            <textarea className="rounded border p-2" rows={3} placeholder="Ghi chu (khong bat buoc)" value={shipping.note} onChange={(e) => setShipping((p) => ({ ...p, note: e.target.value }))} />
            <select className="rounded border p-2" value={shipping.paymentMethod} onChange={(e) => setShipping((p) => ({ ...p, paymentMethod: e.target.value }))}>
              <option value="cod">Thanh toan khi nhan hang (COD)</option>
              <option value="banking">Chuyen khoan</option>
            </select>
          </div>
        </div>
        <div className="rounded-xl bg-white p-5 shadow-sm dark:bg-slate-800">
          <h2 className="mb-3 text-lg font-semibold">Don hang</h2>
          <p className="mb-1 text-sm text-slate-500">Tam tinh: {formatPrice(total)}</p>
          <p className="mb-1 text-sm text-slate-500">Phi van chuyen: {formatPrice(shippingFee)}</p>
          <p className="mb-4 text-lg font-bold text-rose-600">Tong thanh toan: {formatPrice(grandTotal)}</p>
          <button disabled={submitting || !cart.length} onClick={handleCheckout} className="w-full rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-60">
            {submitting ? "Dang xu ly..." : "Xac nhan dat hang"}
          </button>
        </div>
      </div>
    </section>
  );
}
