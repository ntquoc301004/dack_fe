import MainLayout from "../layouts/MainLayout";

const faqs = [
  {
    q: "Lam sao de dat hang?",
    a: "Ban chon sach, them vao gio hang, vao trang thanh toan va dien thong tin nhan hang.",
  },
  {
    q: "Toi co the huy don hang khong?",
    a: "Ban co the huy khi don hang chua chuyen sang trang thai shipped.",
  },
  {
    q: "BookMart co ho tro doi tra khong?",
    a: "Co, trong vong 7 ngay neu sach bi loi in an hoac giao sai san pham.",
  },
];

export default function FaqPage() {
  return (
    <MainLayout>
      <section className="container-main py-12">
        <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-slate-800">
          <h1 className="mb-5 text-3xl font-bold">FAQ</h1>
          <div className="space-y-4">
            {faqs.map((item) => (
              <div key={item.q} className="rounded-lg border border-slate-200 p-4 dark:border-slate-700">
                <p className="font-semibold">{item.q}</p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
