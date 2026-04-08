import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { authService } from "../services/authService";
import { bookService } from "../services/bookService";
import { cartService } from "../services/cartService";
import { categoryService } from "../services/categoryService";
import { orderService } from "../services/orderService";
import { userService } from "../services/userService";
import { formatCartStockErrorMessage } from "../utils/cartErrors";
import { normalizeList } from "../utils/format";

const AppContext = createContext(null);
const USER_STORAGE_KEY = "user_profile";

const extractUserFromProfile = (profileData) => {
  const raw = profileData?.user || profileData || null;
  if (!raw || typeof raw !== "object") return raw;

  const firstName = String(raw.firstName || raw.first_name || "").trim();
  const lastName = String(raw.lastName || raw.last_name || "").trim();
  const fullNameFromParts = [lastName, firstName].filter(Boolean).join(" ").trim();

  return {
    ...raw,
    // Ưu tiên name backend; fallback từ first/lastName để UI hiển thị ngay sau cập nhật.
    name: String(raw.name || "").trim() || fullNameFromParts || raw.email || "",
  };
};
const extractRole = (profileData) => {
  const normalizedUser = extractUserFromProfile(profileData);
  return String(normalizedUser?.role || profileData?.role || "").toLowerCase();
};

const persistUser = (user) => {
  if (!user) {
    localStorage.removeItem(USER_STORAGE_KEY);
    return;
  }
  try {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } catch {
    // ignore quota/storage errors
  }
};
const normalizeCartItems = (response) => {
  const root = response?.data?.data ?? response?.data ?? {};
  const rawItems =
    root?.items ||
    root?.cartItems ||
    root?.cart?.items ||
    root?.cart ||
    (Array.isArray(root) ? root : []);

  if (!Array.isArray(rawItems)) return [];

  return rawItems.map((item) => {
    const book = item?.book || (typeof item?.bookId === "object" && item?.bookId) || {};
    const bookId =
      (typeof item?.bookId === "string" ? item.bookId : null) ||
      item?.bookId?._id ||
      book?._id ||
      book?.id ||
      item?._id;
    const stock = Number(book?.stock ?? item?.stock);
    const price = Number(item?.price ?? book?.price ?? 0);
    const rawOriginal = Number(
      item?.originalPrice ?? book?.originalPrice ?? book?.listPrice ?? item?.listPrice ?? NaN
    );
    const originalPrice =
      Number.isFinite(rawOriginal) && rawOriginal > price ? rawOriginal : undefined;
    return {
      ...item,
      book,
      bookId,
      title: item?.title || book?.title || "Sản phẩm",
      price,
      originalPrice,
      quantity: Number(item?.quantity ?? 1),
      thumbnail: item?.thumbnail || book?.thumbnail || book?.image || "",
      stock: Number.isFinite(stock) ? stock : undefined,
    };
  });
};

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [darkMode, setDarkMode] = useState(localStorage.getItem("dark_mode") === "1");

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem("dark_mode", next ? "1" : "0");
      return next;
    });
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  const loadBooks = useCallback(async (params = {}) => {
    const response = await bookService.getBooks(params);
    setBooks(normalizeList(response, ["books", "items"]));
    return response;
  }, []);

  const loadCategories = useCallback(async () => {
    const response = await categoryService.getCategories();
    setCategories(normalizeList(response, ["categories", "items"]));
    return response;
  }, []);

  const loadCart = useCallback(async () => {
    const response = await cartService.getCart();
    setCart(normalizeCartItems(response));
    return response;
  }, []);

  const loadOrders = useCallback(async () => {
    const response = await orderService.getMyOrders();
    setOrders(normalizeList(response, ["orders", "items"]));
    return response;
  }, []);

  const addToCart = useCallback(async (bookId, quantity = 1) => {
    try {
      await cartService.addToCart({ bookId, quantity });
      toast.success("Đã thêm vào giỏ hàng");
      await loadCart();
    } catch (error) {
      const status = error?.response?.status;
      const data = error?.response?.data;
      if (status === 401) {
        toast.error("Vui lòng đăng nhập để thêm vào giỏ hàng.");
        throw error;
      }
      const message = formatCartStockErrorMessage(data) || data?.message || "Thêm vào giỏ hàng thất bại";
      toast.error(message);
      await loadCart();
      throw error;
    }
  }, [loadCart]);

  const updateCart = useCallback(async (bookId, quantity) => {
    try {
      await cartService.updateCart({ bookId, quantity });
      await loadCart();
    } catch (error) {
      const status = error?.response?.status;
      const data = error?.response?.data;
      if (status === 401) {
        toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
        return;
      }
      const message = formatCartStockErrorMessage(data) || data?.message || "Cập nhật giỏ hàng thất bại";
      toast.error(message);
      await loadCart();
    }
  }, [loadCart]);

  const removeFromCart = useCallback(async (bookId) => {
    try {
      await cartService.removeFromCart({ bookId });
      toast.info("Đã xóa sản phẩm");
      await loadCart();
    } catch (error) {
      const message = error?.response?.data?.message || "Xóa sản phẩm thất bại";
      toast.error(message);
    }
  }, [loadCart]);

  const login = useCallback(async (payload) => {
    const response = await authService.login(payload);
    const token = response?.data?.token || response?.data?.data?.token;
    if (token) localStorage.setItem("access_token", token);
    const profile = await authService.profile();
    const profileData = profile?.data?.data || profile?.data;
    const normalizedUser = extractUserFromProfile(profileData);
    const role = extractRole(profileData);
    if (role) localStorage.setItem("user_role", role);
    setUser(normalizedUser);
    persistUser(normalizedUser);
    toast.success("Đăng nhập thành công");
  }, []);

  const register = useCallback(async (payload) => {
    await authService.register(payload);
    toast.success("Đăng ký thành công, vui lòng đăng nhập");
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user_role");
    localStorage.removeItem(USER_STORAGE_KEY);
    setUser(null);
    setCart([]);
  }, []);

  const loadProfile = useCallback(async () => {
    try {
      const hasToken = localStorage.getItem("access_token");
      if (!hasToken) return;
      const response = await authService.profile();
      const profileData = response?.data?.data || response?.data;
      const normalizedUser = extractUserFromProfile(profileData);
      const role = extractRole(profileData);
      if (role) localStorage.setItem("user_role", role);
      setUser(normalizedUser);
      persistUser(normalizedUser);
      await loadCart();
    } catch {
      localStorage.removeItem("access_token");
      localStorage.removeItem("user_role");
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  }, [loadCart]);

  const updateProfile = useCallback(
    async (payload) => {
      const applyMergedUser = (base) => {
        const merged = { ...(base || {}), ...payload };
        const firstName = String(merged.firstName || "").trim();
        const lastName = String(merged.lastName || "").trim();
        const fromParts = [lastName, firstName].filter(Boolean).join(" ").trim();
        return {
          ...merged,
          name: String(merged.name || "").trim() || fromParts || merged.email || "",
        };
      };

      // Optimistic update: hiển thị thay đổi ngay trên UI.
      setUser((prev) => {
        const next = applyMergedUser(prev);
        persistUser(next);
        return next;
      });

      const res = await userService.updateMe(payload);
      const updatedPayload = res?.data?.data ?? res?.data;
      const updatedUser = extractUserFromProfile(updatedPayload);
      if (updatedUser && typeof updatedUser === "object") {
        setUser((prev) => {
          const next = applyMergedUser({ ...prev, ...updatedUser });
          persistUser(next);
          return next;
        });
      }
      // Đồng bộ lại từ API profile nhưng không để dữ liệu cũ ghi đè trải nghiệm UI.
      loadProfile().catch(() => {});
      return res;
    },
    [loadProfile]
  );

  const uploadAvatar = useCallback(async (file) => {
    const res = await userService.uploadMyAvatar(file);
    const data = res?.data?.data ?? res?.data ?? {};
    const returnedUser = extractUserFromProfile(data?.user || data);
    const avatarUrl =
      data?.avatar ||
      returnedUser?.avatar ||
      returnedUser?.avatarUrl ||
      returnedUser?.profileImage ||
      returnedUser?.photoUrl ||
      "";
    setUser((prev) => {
      const next = {
        ...(prev || {}),
        ...(returnedUser && typeof returnedUser === "object" ? returnedUser : {}),
        ...(avatarUrl ? { avatar: avatarUrl } : {}),
      };
      persistUser(next);
      return next;
    });
    return res;
  }, []);

  const value = useMemo(
    () => ({
      user,
      books,
      categories,
      cart,
      orders,
      darkMode,
      toggleDarkMode,
      login,
      register,
      logout,
      loadProfile,
      updateProfile,
      uploadAvatar,
      loadBooks,
      loadCategories,
      loadCart,
      loadOrders,
      addToCart,
      updateCart,
      removeFromCart,
    }),
    [
      user,
      books,
      categories,
      cart,
      orders,
      darkMode,
      toggleDarkMode,
      login,
      register,
      logout,
      loadProfile,
      updateProfile,
      uploadAvatar,
      loadBooks,
      loadCategories,
      loadCart,
      loadOrders,
      addToCart,
      updateCart,
      removeFromCart,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useAppStore = () => useContext(AppContext);
