import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="mt-14 border-t bg-[#f8f1f1] py-10 text-sm text-gray-500 dark:border-slate-700 dark:bg-slate-800 dark:text-gray-300">
      <div className="container-main grid gap-6 md:grid-cols-4">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-rose-500">Giới thiệu</p>
          <p className="text-xs leading-5">
            BookMart mang đến trải nghiệm mua sách trực tuyến nhanh và dễ dùng.
          </p>
        </div>
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-rose-500">Trợ giúp</p>
          <Link to="/faq" className="block text-xs hover:text-rose-500">
            Câu hỏi thường gặp
          </Link>
          <Link to="/contact" className="block text-xs hover:text-rose-500">
            Liên hệ
          </Link>
        </div>
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-rose-500">Khám phá</p>
          <Link to="/" className="block text-xs hover:text-rose-500">
            Sách
          </Link>
          <Link to="/about" className="block text-xs hover:text-rose-500">
            Giới thiệu
          </Link>
        </div>
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-rose-500">Theo dõi</p>
          <p className="text-xs">Facebook</p>
          <p className="text-xs">Twitter</p>
        </div>
      </div>
    </footer>
  );
}
