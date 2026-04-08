import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { authService } from "../services/authService";

export default function ChangePasswordPage() {
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error("Mật khẩu mới tối thiểu 6 ký tự.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Mật khẩu xác nhận không khớp.");
      return;
    }
    setSubmitting(true);
    try {
      await authService.changePassword({ currentPassword, newPassword });
      toast.success("Đổi mật khẩu thành công. Vui lòng đăng nhập lại nếu cần.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      navigate("/profile");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Đổi mật khẩu thất bại.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="container-main py-12">
      <div className="mx-auto max-w-md rounded-2xl bg-white p-6 shadow-sm dark:bg-slate-800">
        <h1 className="mb-1 text-2xl font-bold">Đổi mật khẩu</h1>
        <p className="mb-4 text-sm text-slate-500">
          <Link to="/profile" className="text-rose-600 hover:underline">
            ← Quay lại tài khoản
          </Link>
        </p>
        <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Mật khẩu hiện tại
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                className="w-full rounded-lg border border-slate-300 p-2.5 dark:border-slate-600 dark:bg-slate-900"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Mật khẩu mới
              </label>
              <input
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                className="w-full rounded-lg border border-slate-300 p-2.5 dark:border-slate-600 dark:bg-slate-900"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Xác nhận mật khẩu mới
              </label>
              <input
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                className="w-full rounded-lg border border-slate-300 p-2.5 dark:border-slate-600 dark:bg-slate-900"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-rose-600 py-2.5 font-semibold text-white disabled:opacity-60"
            >
              {submitting ? "Đang xử lý..." : "Cập nhật mật khẩu"}
            </button>
        </form>
      </div>
    </section>
  );
}
