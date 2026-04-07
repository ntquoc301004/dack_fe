import MainLayout from "../layouts/MainLayout";

export default function AboutPage() {
  return (
    <MainLayout>
      <section className="container-main py-12">
        <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-slate-800">
          <h1 className="mb-4 text-3xl font-bold">Ve BookMart</h1>
          <p className="mb-3 text-slate-600 dark:text-slate-300">
            BookMart la nen tang mua sach truc tuyen, tap trung vao trai nghiem tim kiem nhanh, dat hang de dang
            va giao dien than thien voi nguoi dung.
          </p>
          <p className="text-slate-600 dark:text-slate-300">
            Chung toi mang den da dang the loai sach, gia ca minh bach va dich vu ho tro nhanh chong cho ca khach
            hang moi lan nguoi mua thuong xuyen.
          </p>
        </div>
      </section>
    </MainLayout>
  );
}
