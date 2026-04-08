const faqs = [
  {
    q: "Làm sao để đặt hàng?",
    a: "Bạn chọn sách, thêm vào giỏ hàng, vào trang thanh toán và điền thông tin nhận hàng.",
  },
  {
    q: "Tôi có thể hủy đơn hàng không?",
    a: "Bạn có thể hủy khi đơn hàng chưa chuyển sang trạng thái đang giao (shipped).",
  },
  {
    q: "BookMart có hỗ trợ đổi trả không?",
    a: "Có, trong vòng 7 ngày nếu sách bị lỗi in ấn hoặc giao sai sản phẩm.",
  },
];

export default function FaqPage() {
  return (
    <section className="container-main py-12">
      <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-slate-800">
        <h1 className="mb-5 text-3xl font-bold">Câu hỏi thường gặp</h1>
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
  );
}
