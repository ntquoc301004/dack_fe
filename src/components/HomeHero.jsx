import { BadgeCheck, Truck, Undo2 } from "lucide-react";

export default function HomeHero() {
  return (
    <section className="grid gap-4 lg:grid-cols-[1fr_280px]">
      <div className="overflow-hidden rounded-lg border bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <img
          src="https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=1600&auto=format&fit=crop"
          alt="hero"
          className="h-[220px] w-full object-cover sm:h-[260px] lg:h-[320px]"
        />
      </div>
      <div className="rounded-lg border bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <p className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-100">Chất lượng tốt nhất</p>
        <div className="space-y-3 text-sm">
          <div className="flex items-start gap-3">
            <BadgeCheck size={18} className="mt-0.5 text-blue-600" />
            <div>
              <p className="font-medium">Thanh toán khi nhận hàng</p>
              <p className="text-xs text-slate-500">COD toàn quốc</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Truck size={18} className="mt-0.5 text-emerald-600" />
            <div>
              <p className="font-medium">Giao hàng nhanh</p>
              <p className="text-xs text-slate-500">2–5 ngày làm việc</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Undo2 size={18} className="mt-0.5 text-rose-600" />
            <div>
              <p className="font-medium">Đổi trả</p>
              <p className="text-xs text-slate-500">7 ngày nếu lỗi sản phẩm</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

