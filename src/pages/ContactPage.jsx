import MainLayout from "../layouts/MainLayout";

export default function ContactPage() {
  return (
    <MainLayout>
      <section className="container-main py-12">
        <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-slate-800">
          <h1 className="mb-4 text-3xl font-bold">Lien he</h1>
          <div className="space-y-2 text-slate-600 dark:text-slate-300">
            <p>Email: support@bookmart.vn</p>
            <p>Hotline: 1900 1234</p>
            <p>Dia chi: 123 Nguyen Van Linh, Da Nang</p>
            <p>Thoi gian ho tro: 8:00 - 22:00 (Thu 2 - Chu Nhat)</p>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
