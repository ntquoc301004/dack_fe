import { Eye, EyeOff, Lock, Mail, UserRound } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAppStore } from "../store/AppContext";

export default function RegisterPage() {
  const { register } = useAppStore();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });

  const onSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) {
      toast.error("Mật khẩu tối thiểu 6 ký tự.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error("Mật khẩu xác nhận không khớp.");
      return;
    }

    setSubmitting(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password });
      navigate("/login");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Đăng ký thất bại.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="container-main py-12">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800 lg:grid-cols-[1.05fr_1fr]">
        <div className="hidden bg-gradient-to-br from-indigo-700 via-violet-700 to-fuchsia-700 p-10 text-white lg:block">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/85">BookMart</p>
          <h2 className="mt-6 text-3xl font-extrabold leading-tight">Tạo tài khoản mới</h2>
          <p className="mt-3 text-sm text-white/90">
            Đăng ký để lưu giỏ hàng, cập nhật hồ sơ và nhận thông báo ưu đãi dành cho bạn.
          </p>
        </div>

        <form onSubmit={onSubmit} className="p-6 sm:p-10">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Đăng ký</h1>
          <p className="mt-1 text-sm text-slate-500">Tạo tài khoản trong vài bước đơn giản.</p>

          <div className="mt-6 space-y-4">
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Họ tên</span>
              <div className="flex items-center rounded-xl border border-slate-300 px-3 focus-within:border-indigo-500 dark:border-slate-600">
                <UserRound size={16} className="text-slate-400" />
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full bg-transparent px-2 py-2.5 text-sm outline-none"
                  placeholder="Nguyễn Văn A"
                />
              </div>
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Email</span>
              <div className="flex items-center rounded-xl border border-slate-300 px-3 focus-within:border-indigo-500 dark:border-slate-600">
                <Mail size={16} className="text-slate-400" />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  className="w-full bg-transparent px-2 py-2.5 text-sm outline-none"
                  placeholder="you@example.com"
                />
              </div>
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Mật khẩu</span>
              <div className="flex items-center rounded-xl border border-slate-300 px-3 focus-within:border-indigo-500 dark:border-slate-600">
                <Lock size={16} className="text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={form.password}
                  onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                  className="w-full bg-transparent px-2 py-2.5 text-sm outline-none"
                  placeholder="Tối thiểu 6 ký tự"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="text-slate-400 hover:text-slate-600"
                  aria-label="Hiện hoặc ẩn mật khẩu"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Xác nhận mật khẩu</span>
              <div className="flex items-center rounded-xl border border-slate-300 px-3 focus-within:border-indigo-500 dark:border-slate-600">
                <Lock size={16} className="text-slate-400" />
                <input
                  type="password"
                  required
                  value={form.confirmPassword}
                  onChange={(e) => setForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                  className="w-full bg-transparent px-2 py-2.5 text-sm outline-none"
                  placeholder="Nhập lại mật khẩu"
                />
              </div>
            </label>
          </div>

          <button
            disabled={submitting}
            className="mt-5 w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {submitting ? "Đang tạo tài khoản..." : "Tạo tài khoản"}
          </button>

          <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
            Đã có tài khoản?{" "}
            <Link to="/login" className="font-semibold text-indigo-600 hover:underline">
              Đăng nhập
            </Link>
          </p>
        </form>
      </div>
    </section>
  );
}
