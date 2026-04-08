import { KeyRound, LogOut, MessageCircle, Moon, Package, Search, Shield, ShoppingCart, Sun, User, UserCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAppStore } from "../store/AppContext";

export default function StoreHeader({ keyword, onKeywordChange, cartCount, darkMode, onToggleDarkMode }) {
  const navigate = useNavigate();
  const { user, logout } = useAppStore();
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);
  const isAdmin = String(user?.role || localStorage.getItem("user_role") || "").toLowerCase() === "admin";
  const avatar =
    user?.avatar || user?.avatarUrl || user?.profileImage || user?.photoUrl || user?.image || "";

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) setAccountOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const openAccountMenu = () => {
    if (!user && !localStorage.getItem("access_token")) {
      navigate("/login");
      return;
    }
    setAccountOpen((o) => !o);
  };

  const handleLogout = () => {
    logout();
    setAccountOpen(false);
    navigate("/login");
  };

  return (
    <header className="border-b bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <div className="container-main flex items-center gap-3 py-3">
        <Link to="/" className="text-lg font-extrabold tracking-wide text-rose-600">
          BOOK STORE
        </Link>

        <div className="mx-3 hidden flex-1 items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-600 dark:bg-slate-900 md:flex">
          <Search size={16} className="text-slate-500" />
          <input
            value={keyword}
            onChange={(e) => onKeywordChange(e.target.value)}
            placeholder="Tìm kiếm sách..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>

        <button
          onClick={onToggleDarkMode}
          className="rounded-md border border-slate-200 p-2 hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-700"
          type="button"
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <button
          onClick={() => navigate("/cart")}
          className="relative rounded-md border border-slate-200 p-2 hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-700"
          type="button"
        >
          <ShoppingCart size={18} />
          {!!cartCount && (
            <span className="absolute -right-2 -top-2 rounded-full bg-red-600 px-1.5 text-xs font-semibold text-white">
              {cartCount}
            </span>
          )}
        </button>

        <div className="relative" ref={accountRef}>
          <button
            type="button"
            onClick={openAccountMenu}
            className="rounded-md border border-slate-200 p-2 hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-700"
            aria-expanded={accountOpen}
          >
            {avatar ? (
              <img src={avatar} alt="avatar" className="h-[18px] w-[18px] rounded-full object-cover" />
            ) : (
              <User size={18} />
            )}
          </button>

          {accountOpen && (user || localStorage.getItem("access_token")) && (
            <div className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-600 dark:bg-slate-800">
              <div className="border-b border-slate-100 px-3 py-2 dark:border-slate-700">
                <p className="truncate text-xs text-slate-500">Tài khoản</p>
                <div className="mt-1 flex items-center gap-2">
                  <div className="h-8 w-8 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                    {avatar ? (
                      <img src={avatar} alt="avatar" className="h-full w-full object-cover" />
                    ) : (
                      <div className="grid h-full w-full place-items-center">
                        <User size={14} className="text-slate-400" />
                      </div>
                    )}
                  </div>
                  <p className="truncate font-semibold text-slate-900 dark:text-slate-100">
                    {user?.name || user?.email || "Người dùng"}
                  </p>
                </div>
              </div>
              <Link
                to="/profile"
                onClick={() => setAccountOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-700/80"
              >
                <UserCircle size={18} className="text-slate-500" />
                Thông tin tài khoản
              </Link>
              <Link
                to="/change-password"
                onClick={() => setAccountOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-700/80"
              >
                <KeyRound size={18} className="text-slate-500" />
                Đổi mật khẩu
              </Link>
              <Link
                to="/orders"
                onClick={() => setAccountOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-700/80"
              >
                <Package size={18} className="text-slate-500" />
                Đơn hàng của tôi
              </Link>
              <Link
                to={isAdmin ? "/admin/chats" : "/chat"}
                onClick={() => setAccountOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-700/80"
              >
                <MessageCircle size={18} className="text-slate-500" />
                {isAdmin ? "Chat khách hàng" : "Chat với Admin"}
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setAccountOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-indigo-600 hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-950/30"
                >
                  <Shield size={18} />
                  Admin Dashboard
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 border-t border-slate-100 px-3 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 dark:border-slate-700 dark:hover:bg-red-950/30"
              >
                <LogOut size={18} />
                Đăng xuất
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="border-t bg-slate-50 dark:border-slate-700 dark:bg-slate-900/40">
        <div className="container-main flex items-center gap-5 py-2 text-sm">
          {[
            { to: "/", label: "Trang chủ", end: true },
            { to: "/about", label: "Giới thiệu" },
            { to: "/faq", label: "Câu hỏi thường gặp" },
            { to: "/contact", label: "Liên hệ" },
          ].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `font-medium ${isActive ? "text-rose-600" : "text-slate-600 hover:text-rose-600 dark:text-slate-300"}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </div>
    </header>
  );
}

