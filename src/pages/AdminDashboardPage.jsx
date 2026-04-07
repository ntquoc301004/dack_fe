import { BookOpen, LayoutDashboard, Package, ShoppingBag, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { adminService } from "../services/adminService";
import { useAppStore } from "../store/AppContext";
import { formatPrice } from "../utils/format";

function StatCard({ icon, title, value, tone }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <div className={`mb-3 inline-flex rounded-lg p-2 ${tone}`}>{icon}</div>
      <p className="text-xs uppercase tracking-wider text-slate-500">{title}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </div>
  );
}

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAppStore();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({});
  const [bookForm, setBookForm] = useState({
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
  });
  const [editingBookId, setEditingBookId] = useState(null);
  const [bookKeyword, setBookKeyword] = useState("");
  const [categoryName, setCategoryName] = useState("");

  useEffect(() => {
    const loadAdminData = async () => {
      const [dashboardRes, booksRes, categoriesRes, usersRes, ordersRes] = await Promise.allSettled([
        adminService.getDashboard(),
        adminService.getBooks(),
        adminService.getCategories(),
        adminService.getUsers(),
        adminService.getOrders(),
      ]);

      const pickList = (result, key) => {
        if (result.status !== "fulfilled") return [];
        return result.value?.data?.data?.[key] || result.value?.data?.[key] || [];
      };

      if (dashboardRes.status === "fulfilled") {
        setStats(dashboardRes.value?.data?.data || dashboardRes.value?.data || {});
      }
      setBooks(pickList(booksRes, "books"));
      setCategories(pickList(categoriesRes, "categories"));
      setUsers(pickList(usersRes, "users"));
      setOrders(pickList(ordersRes, "orders"));

      const hasAnyData =
        (booksRes.status === "fulfilled" && pickList(booksRes, "books").length > 0) ||
        (categoriesRes.status === "fulfilled" && pickList(categoriesRes, "categories").length > 0) ||
        (usersRes.status === "fulfilled" && pickList(usersRes, "users").length > 0) ||
        (ordersRes.status === "fulfilled" && pickList(ordersRes, "orders").length > 0);

      if (!hasAnyData) {
        toast.error("Khong lay duoc du lieu backend. Vui long kiem tra token/quyen admin.");
      }
    };
    loadAdminData();
  }, []);

  const refreshBooks = async () => {
    const response = await adminService.getBooks();
    setBooks(response?.data?.data?.books || response?.data?.books || []);
  };
  const refreshCategories = async () => {
    const response = await adminService.getCategories();
    setCategories(response?.data?.data?.categories || response?.data?.categories || []);
  };
  const refreshUsers = async () => {
    const response = await adminService.getUsers();
    setUsers(response?.data?.data?.users || response?.data?.users || []);
  };
  const refreshOrders = async () => {
    const response = await adminService.getOrders();
    setOrders(response?.data?.data?.orders || response?.data?.orders || []);
  };

  const totalRevenue = orders.reduce(
    (sum, order) => sum + Number(order.totalAmount || order.total || 0),
    0
  );
  const topBooks = useMemo(() => books.slice(0, 6), [books]);

  const resetBookForm = () => {
    setBookForm({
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
    });
    setEditingBookId(null);
  };

  const handleSaveBook = async (e) => {
    e.preventDefault();
    try {
      if (!bookForm.title || !bookForm.author || !bookForm.price || !bookForm.stock) {
        toast.error("Vui long nhap day du thong tin bat buoc");
        return;
      }

      const payload = {
        ...bookForm,
        price: Number(bookForm.price),
        stock: Number(bookForm.stock),
        publishedYear: bookForm.publishedYear ? Number(bookForm.publishedYear) : undefined,
        thumbnail: bookForm.image || undefined,
        category: bookForm.categoryId || undefined,
      };

      if (editingBookId) {
        await adminService.updateBook(editingBookId, payload);
        toast.success("Cap nhat sach thanh cong");
      } else {
        await adminService.createBook(payload);
        toast.success("Them sach thanh cong");
      }
      resetBookForm();
      await refreshBooks();
    } catch (error) {
      const message = error?.response?.data?.message || "Them sach that bai. Kiem tra token/quyen va du lieu.";
      toast.error(message);
    }
  };

  const handleDeleteBook = async (id) => {
    if (!window.confirm("Ban chac chan muon xoa sach?")) return;
    await adminService.deleteBook(id);
    toast.success("Da xoa sach");
    await refreshBooks();
  };

  const handleEditBook = (book) => {
    setEditingBookId(book._id || book.id);
    setBookForm({
      title: book.title || "",
      author: book.author || "",
      price: String(book.price ?? ""),
      stock: String(book.stock ?? ""),
      categoryId: book.categoryId?._id || book.categoryId || "",
      image: book.image || book.thumbnail || "",
      description: book.description || "",
      language: book.language || "",
      publisher: book.publisher || "",
      publishedYear: String(book.publishedYear || ""),
    });
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    await adminService.createCategory({ name: categoryName });
    setCategoryName("");
    toast.success("Them danh muc thanh cong");
    await refreshCategories();
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm("Ban chac chan muon xoa danh muc?")) return;
    await adminService.deleteCategory(id);
    toast.success("Da xoa danh muc");
    await refreshCategories();
  };

  const handleUserLock = async (item) => {
    const userId = item._id || item.id;
    if (item.isLocked || item.status === "locked") {
      await adminService.unlockUser(userId);
      toast.success("Da mo khoa user");
    } else {
      await adminService.lockUser(userId);
      toast.success("Da khoa user");
    }
    await refreshUsers();
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm("Ban chac chan muon xoa user?")) return;
    await adminService.deleteUser(id);
    toast.success("Da xoa user");
    await refreshUsers();
  };

  const handleUpdateOrderStatus = async (id, status) => {
    await adminService.updateOrderStatus(id, { status });
    toast.success("Cap nhat trang thai don hang thanh cong");
    await refreshOrders();
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };
  const filteredBooks = books.filter((book) =>
    `${book.title || ""} ${book.author || ""}`.toLowerCase().includes(bookKeyword.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900">
      <div className="mx-auto grid max-w-7xl gap-4 p-4 md:grid-cols-[240px_1fr]">
        <aside className="rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-800">
          <p className="mb-6 text-lg font-extrabold text-rose-600">BookMart Admin</p>
          <nav className="space-y-1 text-sm">
            <button onClick={() => setActiveTab("dashboard")} className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left ${activeTab==="dashboard"?"bg-rose-50 font-semibold text-rose-600":"hover:bg-slate-100 dark:hover:bg-slate-700"}`}>
              <LayoutDashboard size={16} /> Dashboard
            </button>
            <button onClick={() => setActiveTab("books")} className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left ${activeTab==="books"?"bg-rose-50 font-semibold text-rose-600":"hover:bg-slate-100 dark:hover:bg-slate-700"}`}>
              <BookOpen size={16} /> Quan ly sach
            </button>
            <button onClick={() => setActiveTab("categories")} className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left ${activeTab==="categories"?"bg-rose-50 font-semibold text-rose-600":"hover:bg-slate-100 dark:hover:bg-slate-700"}`}>
              <Users size={16} /> Quan ly danh muc
            </button>
            <button onClick={() => setActiveTab("users")} className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left ${activeTab==="users"?"bg-rose-50 font-semibold text-rose-600":"hover:bg-slate-100 dark:hover:bg-slate-700"}`}>
              <Users size={16} /> Quan ly user
            </button>
            <button onClick={() => setActiveTab("orders")} className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left ${activeTab==="orders"?"bg-rose-50 font-semibold text-rose-600":"hover:bg-slate-100 dark:hover:bg-slate-700"}`}>
              <Package size={16} /> Quan ly don hang
            </button>
            <Link className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-700" to="/">
              <BookOpen size={16} /> Store Home
            </Link>
            <button onClick={handleLogout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-700">
              Logout
            </button>
          </nav>
        </aside>

        <main className="space-y-4">
          <section className="rounded-2xl bg-white p-5 shadow-sm dark:bg-slate-800">
            <p className="text-sm text-slate-500">Welcome back</p>
            <h1 className="text-2xl font-bold">{user?.name || user?.email || "Admin"}</h1>
          </section>

          {activeTab === "dashboard" && (
            <>
              <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard icon={<BookOpen size={18} />} title="Books" value={stats.totalBooks || books.length} tone="bg-blue-100 text-blue-700" />
                <StatCard icon={<Package size={18} />} title="Orders" value={stats.totalOrders || orders.length} tone="bg-emerald-100 text-emerald-700" />
                <StatCard icon={<Users size={18} />} title="Categories" value={stats.totalCategories || categories.length} tone="bg-violet-100 text-violet-700" />
                <StatCard icon={<ShoppingBag size={18} />} title="Revenue" value={formatPrice(stats.revenue || totalRevenue)} tone="bg-amber-100 text-amber-700" />
              </section>

              <section className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-slate-800">
                  <h2 className="mb-3 text-lg font-semibold">Recent Orders</h2>
                  <div className="space-y-3">
                    {orders.slice(0, 6).map((order) => (
                      <div key={order._id || order.id} className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                        <p className="text-sm font-semibold">{order._id || order.id}</p>
                        <p className="text-xs text-slate-500">{order.status || "pending"}</p>
                        <p className="text-sm font-bold text-rose-500">
                          {formatPrice(order.totalAmount || order.total || 0)}
                        </p>
                      </div>
                    ))}
                    {!orders.length && <p className="text-sm text-slate-500">Chưa có đơn hàng.</p>}
                  </div>
                </div>

                <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-slate-800">
                  <h2 className="mb-3 text-lg font-semibold">Book Inventory</h2>
                  <div className="space-y-3">
                    {topBooks.map((book) => (
                      <div key={book._id || book.id} className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                        <img
                          src={book.thumbnail || book.image || "https://via.placeholder.com/64x80?text=Book"}
                          alt={book.title}
                          className="h-14 w-11 rounded object-cover"
                        />
                        <div className="min-w-0">
                          <p className="line-clamp-1 text-sm font-semibold">{book.title}</p>
                          <p className="text-xs text-rose-500">{formatPrice(book.price)}</p>
                        </div>
                      </div>
                    ))}
                    {!books.length && <p className="text-sm text-slate-500">Chưa có dữ liệu sách.</p>}
                  </div>
                </div>
              </section>
            </>
          )}

          {activeTab === "books" && (
            <section className="rounded-2xl bg-white p-5 shadow-sm dark:bg-slate-800">
              <h2 className="mb-3 text-lg font-semibold">Quan ly sach</h2>
              <form onSubmit={handleSaveBook} className="mb-4 grid gap-2 md:grid-cols-4">
                <input value={bookForm.title} onChange={(e) => setBookForm((p) => ({ ...p, title: e.target.value }))} placeholder="Ten sach *" className="rounded border p-2" required />
                <input value={bookForm.author} onChange={(e) => setBookForm((p) => ({ ...p, author: e.target.value }))} placeholder="Tac gia *" className="rounded border p-2" required />
                <input type="number" value={bookForm.price} onChange={(e) => setBookForm((p) => ({ ...p, price: e.target.value }))} placeholder="Gia *" className="rounded border p-2" required />
                <input type="number" value={bookForm.stock} onChange={(e) => setBookForm((p) => ({ ...p, stock: e.target.value }))} placeholder="Ton kho *" className="rounded border p-2" required />
                <select value={bookForm.categoryId} onChange={(e) => setBookForm((p) => ({ ...p, categoryId: e.target.value }))} className="rounded border p-2">
                  <option value="">Chon danh muc</option>
                  {categories.map((cat) => (
                    <option key={cat._id || cat.id} value={cat._id || cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                <input value={bookForm.publisher} onChange={(e) => setBookForm((p) => ({ ...p, publisher: e.target.value }))} placeholder="Nha xuat ban" className="rounded border p-2" />
                <input value={bookForm.language} onChange={(e) => setBookForm((p) => ({ ...p, language: e.target.value }))} placeholder="Ngon ngu" className="rounded border p-2" />
                <input type="number" value={bookForm.publishedYear} onChange={(e) => setBookForm((p) => ({ ...p, publishedYear: e.target.value }))} placeholder="Nam xuat ban" className="rounded border p-2" />
                <input value={bookForm.image} onChange={(e) => setBookForm((p) => ({ ...p, image: e.target.value }))} placeholder="Image URL" className="rounded border p-2 md:col-span-2" />
                <input value={bookForm.description} onChange={(e) => setBookForm((p) => ({ ...p, description: e.target.value }))} placeholder="Mo ta ngan" className="rounded border p-2 md:col-span-2" />
                <div className="flex gap-2 md:col-span-4">
                  <button type="submit" className="rounded bg-rose-600 px-3 py-2 text-white">{editingBookId ? "Luu cap nhat" : "Them sach"}</button>
                  {editingBookId && (
                    <button type="button" onClick={resetBookForm} className="rounded border px-3 py-2">
                      Huy sua
                    </button>
                  )}
                </div>
              </form>
              <input
                value={bookKeyword}
                onChange={(e) => setBookKeyword(e.target.value)}
                placeholder="Tim sach theo ten/tac gia..."
                className="mb-3 w-full max-w-sm rounded border p-2"
              />
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead><tr className="border-b"><th className="p-2 text-left">Sach</th><th className="p-2 text-left">Danh muc</th><th className="p-2 text-left">Gia</th><th className="p-2 text-left">Ton</th><th className="p-2 text-left">Chi tiet</th><th className="p-2 text-left">Action</th></tr></thead>
                  <tbody>
                    {filteredBooks.map((book) => (
                      <tr key={book._id || book.id} className="border-b">
                        <td className="p-2">
                          <div className="flex items-center gap-2">
                            <img src={book.image || book.thumbnail || "https://via.placeholder.com/36x48?text=B"} alt={book.title} className="h-12 w-9 rounded object-cover" />
                            <div>
                              <p className="font-medium">{book.title}</p>
                              <p className="text-xs text-slate-500">{book.author || "-"}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-2">{book.categoryId?.name || "-"}</td>
                        <td className="p-2">{formatPrice(book.price)}</td>
                        <td className="p-2">{book.stock || 0}</td>
                        <td className="p-2 text-xs text-slate-500">{book.publisher || "-"} / {book.publishedYear || "-"}</td>
                        <td className="p-2">
                          <div className="flex gap-2">
                            <button onClick={() => handleEditBook(book)} className="rounded bg-blue-100 px-2 py-1 text-blue-700">Sua</button>
                            <button onClick={() => handleDeleteBook(book._id || book.id)} className="rounded bg-red-100 px-2 py-1 text-red-700">Xoa</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === "categories" && (
            <section className="rounded-2xl bg-white p-5 shadow-sm dark:bg-slate-800">
              <h2 className="mb-3 text-lg font-semibold">Quan ly danh muc</h2>
              <form onSubmit={handleCreateCategory} className="mb-4 flex gap-2">
                <input value={categoryName} onChange={(e) => setCategoryName(e.target.value)} placeholder="Ten danh muc" className="w-full max-w-sm rounded border p-2" required />
                <button className="rounded bg-rose-600 px-3 py-2 text-white">Them</button>
              </form>
              <div className="space-y-2">
                {categories.map((item) => (
                  <div key={item._id || item.id} className="flex items-center justify-between rounded border p-3">
                    <span>{item.name}</span>
                    <button onClick={() => handleDeleteCategory(item._id || item.id)} className="rounded bg-red-100 px-2 py-1 text-red-700">Xoa</button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeTab === "users" && (
            <section className="rounded-2xl bg-white p-5 shadow-sm dark:bg-slate-800">
              <h2 className="mb-3 text-lg font-semibold">Quan ly user</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead><tr className="border-b"><th className="p-2 text-left">Ten</th><th className="p-2 text-left">Email</th><th className="p-2 text-left">Role</th><th className="p-2 text-left">Action</th></tr></thead>
                  <tbody>
                    {users.map((item) => (
                      <tr key={item._id || item.id} className="border-b">
                        <td className="p-2">{item.name || "-"}</td>
                        <td className="p-2">{item.email}</td>
                        <td className="p-2">{item.role || "user"}</td>
                        <td className="p-2 space-x-2">
                          <button onClick={() => handleUserLock(item)} className="rounded bg-amber-100 px-2 py-1 text-amber-700">{item.isLocked || item.status === "locked" ? "Unlock" : "Lock"}</button>
                          <button onClick={() => handleDeleteUser(item._id || item.id)} className="rounded bg-red-100 px-2 py-1 text-red-700">Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === "orders" && (
            <section className="rounded-2xl bg-white p-5 shadow-sm dark:bg-slate-800">
              <h2 className="mb-3 text-lg font-semibold">Quan ly don hang</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead><tr className="border-b"><th className="p-2 text-left">Ma don</th><th className="p-2 text-left">Tong tien</th><th className="p-2 text-left">Trang thai</th></tr></thead>
                  <tbody>
                    {orders.map((item) => (
                      <tr key={item._id || item.id} className="border-b">
                        <td className="p-2">{item._id || item.id}</td>
                        <td className="p-2">{formatPrice(item.totalAmount || item.total || 0)}</td>
                        <td className="p-2">
                          <select className="rounded border p-1" value={item.status || "pending"} onChange={(e) => handleUpdateOrderStatus(item._id || item.id, e.target.value)}>
                            <option value="pending">pending</option>
                            <option value="processing">processing</option>
                            <option value="shipped">shipped</option>
                            <option value="completed">completed</option>
                            <option value="cancelled">cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
