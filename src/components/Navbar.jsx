import { Moon, Search, ShoppingCart, Sun, User } from "lucide-react";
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
  const { user } = useAppStore();
  const role = String(user?.role || localStorage.getItem("user_role") || "").toLowerCase();
  const isAdmin = role === "admin";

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

        <button onClick={() => navigate(user ? "/profile" : "/login")} className="rounded-full bg-white/70 p-2 card-hover">
          <User size={17} />
        </button>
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
