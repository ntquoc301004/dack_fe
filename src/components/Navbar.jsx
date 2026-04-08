import {
  KeyRound,
  LogOut,
  Moon,
  Package,
  Search,
  ShoppingCart,
  Sun,
  User,
  UserCircle,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAppStore } from "../store/AppContext";

export default function Navbar({
  keyword,
  onKeywordChange,
  cartCount = 0,
  darkMode,
  onToggleDarkMode,
}) {
  const navigate = useNavigate();
  const { user, logout } = useAppStore();
  const role = String(user?.role || localStorage.getItem("user_role") || "").toLowerCase();
  const isAdmin = role === "admin";
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setAccountOpen(false);
    navigate("/login");
  };

  const openAccountMenu = () => {
    if (!user && !localStorage.getItem("access_token")) {
      navigate("/login");
      return;
    }
    setAccountOpen((o) => !o);
  };

  return (
    <header className="absolute left-0 right-0 top-0 z-40">
      <div className="container-main flex items-center gap-3 py-5">
        <Link to="/" className="text-sm font-bold tracking-[0.18em] text-rose-600">
          BOOK'S TIME
        </Link>

        <div className="ml-auto hidden items-center gap-1 rounded-full border border-white/70 bg-white/70 px-3 py-1.5 backdrop-blur md:flex">
          <Search size={14} className="text-gray-500" />
          <input
            value={keyword}
            onChange={(e) => onKeywordChange(e.target.value)}
            placeholder="Search..."
            className="w-28 bg-transparent text-xs outline-none"
          />
        </div>

        <button onClick={onToggleDarkMode} className="rounded-full bg-white/70 p-2 card-hover" type="button">
          {darkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <button onClick={() => navigate("/cart")} className="relative rounded-full bg-white/70 p-2 card-hover">
          <ShoppingCart size={17} />
          {!!cartCount && (
            <span className="absolute -right-1 -top-1 rounded-full bg-red-600 px-1.5 text-xs text-white">
              {cartCount}
            </span>
          )}
        </button>

        <div className="relative" ref={accountRef}>
          <button
            type="button"
            onClick={openAccountMenu}
            className={`rounded-full bg-white/70 p-2 card-hover ${accountOpen ? "ring-2 ring-rose-400" : ""}`}
            aria-expanded={accountOpen}
            aria-haspopup="true"
          >
            <User size={17} />
          </button>

          {accountOpen && (user || localStorage.getItem("access_token")) && (
            <div
              className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-600 dark:bg-slate-800"
              role="menu"
            >
              <div className="border-b border-slate-100 px-3 py-2 dark:border-slate-700">
                <p className="truncate text-xs text-slate-500">Tài khoản</p>
                <p className="truncate font-semibold text-slate-900 dark:text-slate-100">
                  {user?.name || user?.email || "Người dùng"}
                </p>
                {user?.email && (
                  <p className="truncate text-xs text-slate-500">{user.email}</p>
                )}
              </div>

              <Link
                to="/profile"
                role="menuitem"
                onClick={() => setAccountOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700/80"
              >
                <UserCircle size={18} className="text-slate-500" />
                Thông tin tài khoản
              </Link>
              <Link
                to="/change-password"
                role="menuitem"
                onClick={() => setAccountOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700/80"
              >
                <KeyRound size={18} className="text-slate-500" />
                Đổi mật khẩu
              </Link>
              <Link
                to="/orders"
                role="menuitem"
                onClick={() => setAccountOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700/80"
              >
                <Package size={18} className="text-slate-500" />
                Đơn hàng của tôi
              </Link>

              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 border-t border-slate-100 px-3 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 dark:border-slate-700 dark:hover:bg-red-950/30"
              >
                <LogOut size={18} />
                Đăng xuất
              </button>
            </div>
          )}
        </div>

        {isAdmin && (
          <button
            onClick={() => navigate("/admin")}
            className="rounded-full bg-rose-500 px-3 py-1.5 text-xs font-semibold text-white card-hover"
          >
            Admin
          </button>
        )}
      </div>
    </header>
  );
}
