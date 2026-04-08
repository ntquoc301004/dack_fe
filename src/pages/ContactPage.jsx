export default function ContactPage() {
  return (
    <section className="container-main py-12">
      <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-slate-800">
        <h1 className="mb-4 text-3xl font-bold">Liên hệ</h1>
        <div className="space-y-2 text-slate-600 dark:text-slate-300">
          <p>Email: support@bookmart.vn</p>
          <p>Hotline: 1900 1234</p>
          <p>Địa chỉ: 123 Nguyễn Văn Linh, Đà Nẵng</p>
          <p>Thời gian hỗ trợ: 8:00 – 22:00 (Thứ 2 – Chủ nhật)</p>
        </div>
      </div>
    </section>
  );
}
