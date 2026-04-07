import { Suspense, lazy, useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAppStore } from "../store/AppContext";

const HomePage = lazy(() => import("../pages/HomePage"));
const BookDetailPage = lazy(() => import("../pages/BookDetailPage"));
const CartPage = lazy(() => import("../pages/CartPage"));
const LoginPage = lazy(() => import("../pages/LoginPage"));
const RegisterPage = lazy(() => import("../pages/RegisterPage"));
const CheckoutPage = lazy(() => import("../pages/CheckoutPage"));
const OrderHistoryPage = lazy(() => import("../pages/OrderHistoryPage"));
const AdminDashboardPage = lazy(() => import("../pages/AdminDashboardPage"));
const AboutPage = lazy(() => import("../pages/AboutPage"));
const ContactPage = lazy(() => import("../pages/ContactPage"));
const FaqPage = lazy(() => import("../pages/FaqPage"));
const ProfilePage = lazy(() => import("../pages/ProfilePage"));
const NotFoundPage = lazy(() => import("../pages/NotFoundPage"));

function ProtectedRoute({ children, adminOnly = false }) {
  const { user } = useAppStore();
  const token = localStorage.getItem("access_token");
  const role = String(user?.role || localStorage.getItem("user_role") || "").toLowerCase();
  if (!token) return <Navigate to="/login" replace />;
  if (adminOnly && role !== "admin") return <Navigate to="/" replace />;
  return children;
}

export default function AppRoutes() {
  const { loadProfile } = useAppStore();

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  return (
    <Suspense fallback={<div className="container-main py-8">Đang tải trang...</div>}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/books/:id" element={<BookDetailPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <CheckoutPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <OrderHistoryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
