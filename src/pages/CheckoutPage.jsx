import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { orderService } from "../services/orderService";
import { useAppStore } from "../store/AppContext";
import { formatOrderInsufficientError } from "../utils/cartErrors";
import { formatPrice } from "../utils/format";

const PAYMENT_OPTIONS = [
  { value: "cod", label: "COD — Thanh toán khi nhận hàng" },
  { value: "COD", label: "COD (alias)" },
  { value: "bank_transfer", label: "Chuyển khoản ngân hàng" },
  { value: "momo", label: "MoMo" },
  { value: "vnpay", label: "VNPay" },
  { value: "paypal", label: "PayPal" },
  { value: "stripe", label: "Stripe" },
];

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, loadCart, user, loadProfile } = useAppStore();
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    city: "",
    district: "",
    ward: "",
    street: "",
    note: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [submitting, setSubmitting] = useState(false);
  const [insufficient, setInsufficient] = useState(null);
  const [prefilledFromProfile, setPrefilledFromProfile] = useState(false);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    if (!user || prefilledFromProfile) return;

    const fallbackName = [user?.lastName, user?.firstName].filter(Boolean).join(" ").trim();
    const fullName = String(user?.name || fallbackName || "").trim();
    const phone = String(user?.phone || user?.phoneNumber || user?.mobile || "").trim();

    const addr =
      user?.address ||
      user?.shippingAddress ||
      user?.defaultAddress ||
      user?.profile?.address ||
      {};

    let city = "";
    let district = "";
    let ward = "";
    let street = "";

    if (typeof addr === "object" && addr) {
      city = String(addr?.city || addr?.province || addr?.state || "").trim();
      district = String(addr?.district || addr?.county || "").trim();
      ward = String(addr?.ward || addr?.commune || "").trim();
      street = String(addr?.street || addr?.streetAddress || addr?.line1 || "").trim();
    }

    setForm((prev) => ({
      ...prev,
      fullName: fullName || prev.fullName,
      phone: phone || prev.phone,
      city: city || prev.city,
      district: district || prev.district,
      ward: ward || prev.ward,
      street: street || prev.street,
    }));
    setPrefilledFromProfile(true);
  }, [user, prefilledFromProfile]);

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
    0
  );

  const preflightWarnings = useMemo(() => {
    return cart.filter((item) => {
      if (item.stock == null || !Number.isFinite(item.stock)) return false;
      return item.quantity > item.stock;
    });
  }, [cart]);

  const shippingAddress = useMemo(() => {
    const { fullName, phone, street, ward, district, city, note } = form;
    return [
      [fullName, phone].filter(Boolean).join(" - "),
      [street, ward, district, city].filter(Boolean).join(", "),
      note ? `Ghi chú: ${note}` : "",
    ]
      .filter(Boolean)
      .join(" | ");
  }, [form]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const addr = shippingAddress.trim();
    if (!form.fullName.trim() || !form.phone.trim() || !form.city.trim() || !form.district.trim() || !form.ward.trim() || !form.street.trim()) {
      toast.error("Vui lòng điền đầy đủ thông tin nhận hàng.");
      return;
    }
    if (addr.length < 15) {
      toast.error("Địa chỉ giao hàng chưa hợp lệ.");
      return;
    }
    if (!cart.length) {
      toast.error("Giỏ hàng trống.");
      return;
    }

    setInsufficient(null);
    setSubmitting(true);
    try {
      await loadCart();
      const res = await orderService.createOrder({
        shippingAddress: addr,
        paymentMethod,
      });
      if (res.status !== 201) {
        toast.error(res.data?.message || "Đặt hàng không thành công.");
        return;
      }
      toast.success("Đặt hàng thành công");
      await loadCart();
      navigate("/orders");
    } catch (error) {
      const data = error?.response?.data;
      const { lines, summary } = formatOrderInsufficientError(data || {});
      if (lines.length) {
        setInsufficient({ lines, summary });
        toast.error(summary);
      } else {
        toast.error(data?.message || error?.message || "Đặt hàng thất bại");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="container-main py-8">
      <h1 className="mb-4 text-2xl font-bold">Thanh toán</h1>

      {preflightWarnings.length > 0 && (
        <div className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100">
          <p className="font-semibold">Cảnh báo: số lượng trong giỏ có thể vượt tồn kho (đã đồng bộ từ server).</p>
          <ul className="mt-2 list-inside list-disc">
            {preflightWarnings.map((item) => (
              <li key={item.bookId}>
                «{item.title}»: trong giỏ {item.quantity}, kho {item.stock ?? "—"}.
              </li>
            ))}
          </ul>
          <Link to="/cart" className="mt-2 inline-block font-medium text-rose-600 underline">
            Chỉnh sửa giỏ hàng
          </Link>
        </div>
      )}

      {insufficient && (
        <div className="mb-4 rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-900 dark:border-red-800 dark:bg-red-950/40 dark:text-red-100">
          <p className="font-semibold">{insufficient.summary}</p>
          <ul className="mt-2 list-inside list-disc">
            {insufficient.lines.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
          <Link to="/cart" className="mt-3 inline-block rounded bg-rose-600 px-4 py-2 text-white">
            Chỉnh sửa giỏ hàng
          </Link>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid gap-5 lg:grid-cols-[1.15fr_1fr]">
        <div className="space-y-4">
          <div className="rounded-xl border bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <p className="mb-4 text-sm text-slate-500">
              Vui lòng điền thông tin nhận hàng. Dữ liệu được lưu kèm đơn hàng.
            </p>

            <Field label="Họ tên người nhận" required>
              <input
                value={form.fullName}
                onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                className="w-full rounded-lg border p-2.5 text-sm dark:border-slate-600 dark:bg-slate-900"
                placeholder="Nhập họ tên"
              />
            </Field>

            <Field label="Số điện thoại" required>
              <input
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                className="w-full rounded-lg border p-2.5 text-sm dark:border-slate-600 dark:bg-slate-900"
                placeholder="Nhập số điện thoại"
              />
            </Field>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Tỉnh / Thành phố" required>
                <input
                  value={form.city}
                  onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                  className="w-full rounded-lg border p-2.5 text-sm dark:border-slate-600 dark:bg-slate-900"
                  placeholder="TP HCM"
                />
              </Field>
              <Field label="Quận / Huyện" required>
                <input
                  value={form.district}
                  onChange={(e) => setForm((p) => ({ ...p, district: e.target.value }))}
                  className="w-full rounded-lg border p-2.5 text-sm dark:border-slate-600 dark:bg-slate-900"
                  placeholder="Thủ Đức"
                />
              </Field>
            </div>

            <Field label="Phường / Xã" required>
              <input
                value={form.ward}
                onChange={(e) => setForm((p) => ({ ...p, ward: e.target.value }))}
                className="w-full rounded-lg border p-2.5 text-sm dark:border-slate-600 dark:bg-slate-900"
                placeholder="Linh Tây"
              />
            </Field>

            <Field label="Số nhà, tên đường" required>
              <input
                value={form.street}
                onChange={(e) => setForm((p) => ({ ...p, street: e.target.value }))}
                className="w-full rounded-lg border p-2.5 text-sm dark:border-slate-600 dark:bg-slate-900"
                placeholder="61/11..."
              />
            </Field>

            <Field label="Ghi chú (tùy chọn)">
              <textarea
                rows={2}
                value={form.note}
                onChange={(e) => setForm((p) => ({ ...p, note: e.target.value }))}
                className="w-full rounded-lg border p-2.5 text-sm dark:border-slate-600 dark:bg-slate-900"
                placeholder="Giao giờ hành chính, gọi trước khi giao..."
              />
            </Field>
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <h2 className="mb-3 text-sm font-bold uppercase">Phương thức thanh toán</h2>
            <div className="space-y-2">
              {PAYMENT_OPTIONS.map((opt) => (
                <label
                  key={`${opt.value}-${opt.label}`}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm ${
                    paymentMethod === opt.value
                      ? "border-rose-400 bg-rose-50 dark:border-rose-600 dark:bg-rose-900/20"
                      : "border-slate-200 dark:border-slate-600"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === opt.value}
                    onChange={() => setPaymentMethod(opt.value)}
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <h2 className="mb-3 text-sm font-bold uppercase">Đơn hàng</h2>
          <div className="overflow-hidden rounded-lg border dark:border-slate-700">
            <div className="grid grid-cols-[1fr_48px_110px] bg-slate-50 px-3 py-2 text-xs font-semibold dark:bg-slate-900/40">
              <span>Sách</span>
              <span className="text-center">SL</span>
              <span className="text-right">Thành tiền</span>
            </div>

            <div className="max-h-[360px] overflow-auto">
              {cart.map((item) => {
                const qty = Number(item.quantity || 1);
                const line = Number(item.price || 0) * qty;
                return (
                  <div
                    key={item.bookId || item._id}
                    className="grid grid-cols-[1fr_48px_110px] items-center border-t px-3 py-2 text-sm dark:border-slate-700"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <img
                        src={item.thumbnail || "https://via.placeholder.com/52x72?text=Sách"}
                        alt={item.title}
                        className="h-14 w-10 shrink-0 rounded object-cover"
                      />
                      <span className="line-clamp-2">{item.title}</span>
                    </div>
                    <span className="text-center">{qty}</span>
                    <span className="text-right font-semibold text-slate-700 dark:text-slate-200">{formatPrice(line)}</span>
                  </div>
                );
              })}
              {!cart.length && <p className="px-3 py-4 text-sm text-slate-500">Giỏ hàng trống.</p>}
            </div>

            <div className="grid grid-cols-[1fr_110px] border-t bg-slate-50 px-3 py-2 text-sm font-bold dark:border-slate-700 dark:bg-slate-900/40">
              <span className="text-right">Tổng tiền</span>
              <span className="text-right text-rose-600">{formatPrice(total)}</span>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <Link to="/cart" className="text-sm text-slate-600 hover:underline dark:text-slate-300">
              ← Quay lại giỏ hàng
            </Link>
            <button
              type="submit"
              disabled={submitting || !cart.length}
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {submitting ? "Đang xử lý..." : "Đặt hàng"}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}

function Field({ label, required = false, children }) {
  return (
    <label className="mb-3 block">
      <span className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">
        {label}
        {required ? " *" : ""}
      </span>
      {children}
    </label>
  );
}
