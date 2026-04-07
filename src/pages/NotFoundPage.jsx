import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <section className="container-main py-16 text-center">
      <h1 className="text-3xl font-bold">404</h1>
      <p className="mt-2">Trang không tồn tại.</p>
      <Link to="/" className="mt-4 inline-block rounded bg-blue-600 px-4 py-2 text-white">
        Về trang chủ
      </Link>
    </section>
  );
}
