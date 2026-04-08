import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { adminService } from "../services/adminService";

const EMPTY_FORM = {
  title: "",
  author: "",
  price: "",
  stock: "",
  categoryId: "",
  image: "",
  description: "",
  language: "",
  publisher: "",
  publishedYear: "",
};

export default function AdminBookFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);

  const pageTitle = useMemo(() => (isEdit ? "Sửa sách" : "Thêm sách"), [isEdit]);

  useEffect(() => {
    const load = async () => {
      try {
        const categoriesRes = await adminService.getCategories();
        setCategories(categoriesRes?.data?.data?.categories || categoriesRes?.data?.categories || []);

        if (!isEdit) return;
        let bookData = null;
        try {
          const bookRes = await adminService.getBook(id);
          bookData = bookRes?.data?.data?.book || bookRes?.data?.book || bookRes?.data?.data || bookRes?.data;
        } catch {
          const booksRes = await adminService.getBooks();
          const list = booksRes?.data?.data?.books || booksRes?.data?.books || [];
          bookData = list.find((b) => String(b?._id || b?.id) === String(id));
        }
        if (!bookData) {
          toast.error("Không tìm thấy sách cần chỉnh sửa.");
          navigate("/admin");
          return;
        }
        setForm({
          title: bookData.title || "",
          author: bookData.author || "",
          price: String(bookData.price ?? ""),
          stock: String(bookData.stock ?? ""),
          categoryId: bookData.categoryId?._id || bookData.categoryId || "",
          image: bookData.image || bookData.thumbnail || "",
          description: bookData.description || "",
          language: bookData.language || "",
          publisher: bookData.publisher || "",
          publishedYear: String(bookData.publishedYear || ""),
        });
      } catch (error) {
        toast.error(error?.response?.data?.message || "Không tải được dữ liệu sách.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, isEdit, navigate]);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.author || !form.price || !form.stock) {
      toast.error("Vui lòng nhập đầy đủ thông tin bắt buộc.");
      return;
    }
    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
      publishedYear: form.publishedYear ? Number(form.publishedYear) : undefined,
      thumbnail: form.image || undefined,
      image: form.image || undefined,
      category: form.categoryId || undefined,
      categoryId: form.categoryId || undefined,
    };
    Object.keys(payload).forEach((k) => {
      if (payload[k] === "" || payload[k] === undefined) delete payload[k];
    });

    setSubmitting(true);
    try {
      if (isEdit) {
        await adminService.updateBook(id, payload);
        toast.success("Cập nhật sách thành công.");
      } else {
        await adminService.createBook(payload);
        toast.success("Thêm sách thành công.");
      }
      navigate("/admin");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Lưu sách thất bại.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="container-main py-8 text-sm text-slate-500">Đang tải dữ liệu...</div>;
  }

  return (
    <section className="container-main py-8">
      <div className="mx-auto max-w-4xl rounded-2xl border bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h1 className="text-2xl font-bold">{pageTitle}</h1>
          <Link to="/admin" className="text-sm font-medium text-indigo-600 hover:underline">
            ← Quay lại quản lý sách
          </Link>
        </div>

        <form onSubmit={onSubmit} className="grid gap-3 md:grid-cols-4">
          <input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} placeholder="Tên sách *" className="rounded border p-2 dark:border-slate-600 dark:bg-slate-900 md:col-span-2" required />
          <input value={form.author} onChange={(e) => setForm((p) => ({ ...p, author: e.target.value }))} placeholder="Tác giả *" className="rounded border p-2 dark:border-slate-600 dark:bg-slate-900 md:col-span-2" required />
          <input type="number" value={form.price} onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))} placeholder="Giá *" className="rounded border p-2 dark:border-slate-600 dark:bg-slate-900" required />
          <input type="number" value={form.stock} onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))} placeholder="Tồn kho *" className="rounded border p-2 dark:border-slate-600 dark:bg-slate-900" required />
          <select value={form.categoryId} onChange={(e) => setForm((p) => ({ ...p, categoryId: e.target.value }))} className="rounded border p-2 dark:border-slate-600 dark:bg-slate-900 md:col-span-2">
            <option value="">Chọn danh mục</option>
            {categories.map((cat) => (
              <option key={cat._id || cat.id} value={cat._id || cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          <input value={form.publisher} onChange={(e) => setForm((p) => ({ ...p, publisher: e.target.value }))} placeholder="Nhà xuất bản" className="rounded border p-2 dark:border-slate-600 dark:bg-slate-900" />
          <input value={form.language} onChange={(e) => setForm((p) => ({ ...p, language: e.target.value }))} placeholder="Ngôn ngữ" className="rounded border p-2 dark:border-slate-600 dark:bg-slate-900" />
          <input type="number" value={form.publishedYear} onChange={(e) => setForm((p) => ({ ...p, publishedYear: e.target.value }))} placeholder="Năm xuất bản" className="rounded border p-2 dark:border-slate-600 dark:bg-slate-900" />
          <input value={form.image} onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))} placeholder="Image URL" className="rounded border p-2 dark:border-slate-600 dark:bg-slate-900 md:col-span-3" />
          <textarea value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} placeholder="Mô tả ngắn" rows={3} className="rounded border p-2 dark:border-slate-600 dark:bg-slate-900 md:col-span-4" />
          <div className="md:col-span-4">
            <button disabled={submitting} className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-60">
              {submitting ? "Đang lưu..." : isEdit ? "Lưu cập nhật" : "Thêm sách"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

