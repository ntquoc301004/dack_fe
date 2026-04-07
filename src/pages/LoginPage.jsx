import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAppStore } from "../store/AppContext";

export default function LoginPage() {
  const { login } = useAppStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });

  const onSubmit = async (e) => {
    e.preventDefault();
    await login(form);
    const role = String(localStorage.getItem("user_role") || "").toLowerCase();
    navigate(role === "admin" ? "/admin" : "/");
  };

  return (
    <section className="container-main grid min-h-[70vh] place-items-center py-10">
      <form onSubmit={onSubmit} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-sm dark:bg-slate-800">
        <h1 className="mb-1 text-2xl font-bold">Dang nhap</h1>
        <p className="mb-4 text-sm text-slate-500">Dang nhap de mua sach va theo doi don hang.</p>
        <input className="mb-3 w-full rounded border p-2" placeholder="Email" onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input type="password" className="mb-3 w-full rounded border p-2" placeholder="Mat khau" onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <button className="w-full rounded bg-blue-600 py-2 text-white">Dang nhap</button>
        <p className="mt-3 text-sm">
          Chua co tai khoan? <Link to="/register" className="text-blue-600">Dang ky</Link>
        </p>
      </form>
    </section>
  );
}
