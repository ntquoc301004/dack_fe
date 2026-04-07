import { useEffect } from "react";
import { useAppStore } from "../store/AppContext";
import { formatPrice } from "../utils/format";

export default function OrderHistoryPage() {
  const { orders, loadOrders } = useAppStore();

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  return (
    <section className="container-main py-8">
      <h1 className="mb-4 text-2xl font-bold">Lịch sử đơn hàng</h1>
      <div className="space-y-3">
        {orders.map((order) => (
          <div key={order._id || order.id} className="rounded-lg bg-white p-4 shadow-sm dark:bg-slate-800">
            <p className="text-sm text-slate-500">Mã đơn: {order._id || order.id}</p>
            <p className="mt-1">
              Tổng: <span className="font-semibold text-red-600">{formatPrice(order.totalAmount || order.total)}</span>
            </p>
            <p className="mt-1 text-sm">Trạng thái: <span className="font-medium uppercase">{order.status || "pending"}</span></p>
          </div>
        ))}
        {!orders.length && <p className="text-sm text-slate-500">Ban chua co don hang nao.</p>}
      </div>
    </section>
  );
}
