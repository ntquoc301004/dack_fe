import { Suspense, lazy, useEffect } from "react";
import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import { useAppStore } from "../store/AppContext";

const HomePage = lazy(() => import("../pages/HomePage"));
const BookDetailPage = lazy(() => import("../pages/BookDetailPage"));
const CartPage = lazy(() => import("../pages/CartPage"));
const LoginPage = lazy(() => import("../pages/LoginPage"));
const RegisterPage = lazy(() => import("../pages/RegisterPage"));
const ForgotPasswordPage = lazy(() => import("../pages/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("../pages/ResetPasswordPage"));
const CheckoutPage = lazy(() => import("../pages/CheckoutPage"));
const OrderHistoryPage = lazy(() => import("../pages/OrderHistoryPage"));
const UserChatPage = lazy(() => import("../pages/UserChatPage"));
const AdminDashboardPage = lazy(() => import("../pages/AdminDashboardPage"));
const AdminBookFormPage = lazy(() => import("../pages/AdminBookFormPage"));
const AdminChatPage = lazy(() => import("../pages/AdminChatPage"));
const AboutPage = lazy(() => import("../pages/AboutPage"));
const ContactPage = lazy(() => import("../pages/ContactPage"));
const FaqPage = lazy(() => import("../pages/FaqPage"));
const ProfilePage = lazy(() => import("../pages/ProfilePage"));
const ChangePasswordPage = lazy(() => import("../pages/ChangePasswordPage"));
const NotFoundPage = lazy(() => import("../pages/NotFoundPage"));

function ProtectedRoute({ children, adminOnly = false }) {
  const { user } = useAppStore();
  const token = localStorage.getItem("access_token");
  const role = String(user?.role || localStorage.getItem("user_role") || "").toLowerCase();
  if (!token) return <Navigate to="/login" replace />;
  if (adminOnly && role !== "admin") return <Navigate to="/" replace />;
  return children;
}

function LayoutRoute() {
  return (
    <MainLayout>
      <Outlet />
    </MainLayout>
  );
}

export default function AppRoutes() {
  const { loadProfile } = useAppStore();

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  return (
    <Suspense fallback={<div className="container-main py-8">Đang tải trang...</div>}>
      <Routes>
        <Route element={<LayoutRoute />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetailPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route
            path="/cart"
            element={
              <ProtectedRoute>
                <CartPage />
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/books/new"
            element={
              <ProtectedRoute adminOnly>
                <AdminBookFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/books/:id/edit"
            element={
              <ProtectedRoute adminOnly>
                <AdminBookFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/chats"
            element={
              <ProtectedRoute adminOnly>
                <AdminChatPage />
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
            path="/chat"
            element={
              <ProtectedRoute>
                <UserChatPage />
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
          <Route
            path="/change-password"
            element={
              <ProtectedRoute>
                <ChangePasswordPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
