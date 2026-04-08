import { Lock } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { authService } from "../services/authService";

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const params = useParams();
  const [searchParams] = useSearchParams();
  const tokenFromUrl = useMemo(
    () => searchParams.get("token") || searchParams.get("resetToken") || searchParams.get("code") || "",
    [searchParams]
  );
  const tokenFromPath = String(params?.token || "").trim();
  const initialToken = tokenFromPath || tokenFromUrl;
  const [form, setForm] = useState({ token: initialToken, newPassword: "", confirmPassword: "" });
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    const token = String(form.token || "").trim();
    if (!token) {
      toast.error("Vui lòng nhập token đặt lại mật khẩu.");
      return;
    }
    if (form.newPassword.length < 6) {
      toast.error("Mật khẩu mới tối thiểu 6 ký tự.");
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      toast.error("Mật khẩu xác nhận không khớp.");
      return;
    }

    setSubmitting(true);
    try {
      await authService.resetPassword({
        token,
        resetToken: token,
        code: token,
        otp: token,
        newPassword: form.newPassword,
        password: form.newPassword,
        confirmPassword: form.confirmPassword,
      });
      toast.success("Đặt lại mật khẩu thành công. Vui lòng đăng nhập lại.");
      navigate("/login");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Đặt lại mật khẩu thất bại.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="container-main py-12">
      <div className="mx-auto w-full max-w-lg rounded-3xl border bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Đặt lại mật khẩu</h1>
        <p className="mt-2 text-sm text-slate-500">
          Nhập token từ email và mật khẩu mới để hoàn tất.
        </p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Token</span>
            <input
              required
              value={form.token}
              onChange={(e) => setForm((p) => ({ ...p, token: e.target.value }))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-rose-500 dark:border-slate-600 dark:bg-slate-900"
              placeholder="Dán token tại đây"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Mật khẩu mới</span>
            <div className="flex items-center rounded-xl border border-slate-300 px-3 focus-within:border-rose-500 dark:border-slate-600">
              <Lock size={16} className="text-slate-400" />
              <input
                type="password"
                required
                value={form.newPassword}
                onChange={(e) => setForm((p) => ({ ...p, newPassword: e.target.value }))}
                className="w-full bg-transparent px-2 py-2.5 text-sm outline-none"
                placeholder="Tối thiểu 6 ký tự"
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Xác nhận mật khẩu mới
            </span>
            <div className="flex items-center rounded-xl border border-slate-300 px-3 focus-within:border-rose-500 dark:border-slate-600">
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

          <button
            disabled={submitting}
            className="w-full rounded-xl bg-rose-600 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
          >
            {submitting ? "Đang cập nhật..." : "Đặt lại mật khẩu"}
          </button>
        </form>

        <div className="mt-5 text-sm text-slate-600 dark:text-slate-300">
          <Link to="/login" className="font-medium text-rose-600 hover:underline">
            ← Quay lại đăng nhập
          </Link>
        </div>
      </div>
    </section>
  );
}

