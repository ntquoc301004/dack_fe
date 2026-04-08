import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAppStore } from "../store/AppContext";

export default function LoginPage() {
  const { login } = useAppStore();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(form);
      const role = String(localStorage.getItem("user_role") || "").toLowerCase();
      navigate(role === "admin" ? "/admin" : "/");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Đăng nhập thất bại.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="container-main py-12">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800 lg:grid-cols-[1.05fr_1fr]">
        <div className="hidden bg-gradient-to-br from-rose-600 via-fuchsia-600 to-indigo-700 p-10 text-white lg:block">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/85">BookMart</p>
          <h2 className="mt-6 text-3xl font-extrabold leading-tight">Chào mừng bạn quay trở lại</h2>
          <p className="mt-3 text-sm text-white/90">
            Đăng nhập để theo dõi đơn hàng, lưu địa chỉ và nhận ưu đãi dành riêng cho thành viên.
          </p>
        </div>

        <form onSubmit={onSubmit} className="p-6 sm:p-10">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Đăng nhập</h1>
          <p className="mt-1 text-sm text-slate-500">Nhập thông tin tài khoản của bạn.</p>

          <div className="mt-6 space-y-4">
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Email</span>
              <div className="flex items-center rounded-xl border border-slate-300 px-3 focus-within:border-rose-500 dark:border-slate-600">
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
              <div className="flex items-center rounded-xl border border-slate-300 px-3 focus-within:border-rose-500 dark:border-slate-600">
                <Lock size={16} className="text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={form.password}
                  onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                  className="w-full bg-transparent px-2 py-2.5 text-sm outline-none"
                  placeholder="Nhập mật khẩu"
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
          </div>

          <div className="mt-3 text-right">
            <Link to="/forgot-password" className="text-sm font-medium text-rose-600 hover:underline">
              Quên mật khẩu?
            </Link>
          </div>

          <button
            disabled={submitting}
            className="mt-5 w-full rounded-xl bg-rose-600 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
          >
            {submitting ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>

          <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
            Chưa có tài khoản?{" "}
            <Link to="/register" className="font-semibold text-rose-600 hover:underline">
              Đăng ký
            </Link>
          </p>
        </form>
      </div>
    </section>
  );
}
