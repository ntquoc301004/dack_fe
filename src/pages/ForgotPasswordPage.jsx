import { Mail } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { authService } from "../services/authService";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [debugToken, setDebugToken] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await authService.forgotPassword({ email: email.trim() });
      const data = res?.data?.data ?? res?.data ?? {};
      const token =
        data?.token ||
        data?.resetToken ||
        data?.reset_password_token ||
        data?.code ||
        data?.otp ||
        "";
      if (token) setDebugToken(String(token));
      setSent(true);
      toast.success("Đã gửi yêu cầu đặt lại mật khẩu. Vui lòng kiểm tra email.");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Không thể gửi yêu cầu đặt lại mật khẩu.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="container-main py-12">
      <div className="mx-auto w-full max-w-lg rounded-3xl border bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Quên mật khẩu</h1>
        <p className="mt-2 text-sm text-slate-500">
          Nhập email đã đăng ký để nhận hướng dẫn đặt lại mật khẩu.
        </p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Email</span>
            <div className="flex items-center rounded-xl border border-slate-300 px-3 focus-within:border-rose-500 dark:border-slate-600">
              <Mail size={16} className="text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-transparent px-2 py-2.5 text-sm outline-none"
                placeholder="you@example.com"
              />
            </div>
          </label>

          <button
            disabled={submitting}
            className="w-full rounded-xl bg-rose-600 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
          >
            {submitting ? "Đang gửi..." : "Gửi yêu cầu"}
          </button>
        </form>

        {sent && (
          <div className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300">
            Nếu email tồn tại trong hệ thống, bạn sẽ nhận được liên kết hoặc mã xác nhận để đặt lại mật khẩu.
            {!!debugToken && (
              <div className="mt-2 rounded bg-white/70 p-2 text-xs text-slate-700 dark:bg-slate-900/50 dark:text-slate-200">
                <p className="font-semibold">Token (dev):</p>
                <p className="break-all">{debugToken}</p>
                <p className="mt-1">
                  Mở{" "}
                  <Link
                    to={`/reset-password?token=${encodeURIComponent(debugToken)}`}
                    className="font-semibold text-rose-600 hover:underline"
                  >
                    trang đặt lại mật khẩu
                  </Link>
                  .
                </p>
              </div>
            )}
          </div>
        )}

        <div className="mt-5 text-sm text-slate-600 dark:text-slate-300">
          <Link to="/login" className="font-medium text-rose-600 hover:underline">
            ← Quay lại đăng nhập
          </Link>
        </div>
      </div>
    </section>
  );
}

