import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAppStore } from "../store/AppContext";

export default function RegisterPage() {
  const { register } = useAppStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const onSubmit = async (e) => {
    e.preventDefault();
    await register(form);
    navigate("/login");
  };

  return (
    <section className="container-main grid min-h-[70vh] place-items-center py-10">
      <form onSubmit={onSubmit} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-sm dark:bg-slate-800">
        <h1 className="mb-1 text-2xl font-bold">Tao tai khoan</h1>
        <p className="mb-4 text-sm text-slate-500">Dang ky de bat dau mua sach tren BookMart.</p>
        <input className="mb-3 w-full rounded border p-2" placeholder="Ho ten" onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className="mb-3 w-full rounded border p-2" placeholder="Email" onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input type="password" className="mb-3 w-full rounded border p-2" placeholder="Mat khau" onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <button className="w-full rounded bg-blue-600 py-2 text-white">Dang ky</button>
        <p className="mt-3 text-sm">
          Da co tai khoan? <Link to="/login" className="text-blue-600">Dang nhap</Link>
        </p>
      </form>
    </section>
  );
}
