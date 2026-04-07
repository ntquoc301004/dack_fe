import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { authService } from "../services/authService";
import { bookService } from "../services/bookService";
import { cartService } from "../services/cartService";
import { categoryService } from "../services/categoryService";
import { orderService } from "../services/orderService";
import { normalizeList } from "../utils/format";

const AppContext = createContext(null);

const extractUserFromProfile = (profileData) => profileData?.user || profileData || null;
const extractRole = (profileData) => {
  const normalizedUser = extractUserFromProfile(profileData);
  return String(normalizedUser?.role || profileData?.role || "").toLowerCase();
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
    const book = item?.book || item?.bookId || {};
    return {
      ...item,
      bookId: item?.bookId?._id || item?.bookId || book?._id || book?.id || item?._id,
      title: item?.title || book?.title || "San pham",
      price: Number(item?.price ?? book?.price ?? 0),
      quantity: Number(item?.quantity ?? 1),
      thumbnail: item?.thumbnail || book?.thumbnail || book?.image || "",
    };
  });
};

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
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
      const message = error?.response?.data?.message || "Them vao gio hang that bai";
      toast.error(message);
      throw error;
    }
  }, [loadCart]);

  const updateCart = useCallback(async (bookId, quantity) => {
    try {
      await cartService.updateCart({ bookId, quantity });
      await loadCart();
    } catch (error) {
      const message = error?.response?.data?.message || "Cap nhat gio hang that bai";
      toast.error(message);
    }
  }, [loadCart]);

  const removeFromCart = useCallback(async (bookId) => {
    try {
      await cartService.removeFromCart({ bookId });
      toast.info("Đã xóa sản phẩm");
      await loadCart();
    } catch (error) {
      const message = error?.response?.data?.message || "Xoa san pham that bai";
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
    toast.success("Đăng nhập thành công");
  }, []);

  const register = useCallback(async (payload) => {
    await authService.register(payload);
    toast.success("Đăng ký thành công, vui lòng đăng nhập");
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user_role");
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
      await loadCart();
    } catch {
      localStorage.removeItem("access_token");
      localStorage.removeItem("user_role");
    }
  }, [loadCart]);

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
