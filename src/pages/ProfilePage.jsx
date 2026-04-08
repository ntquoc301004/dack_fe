import { useEffect, useMemo, useState } from "react";
import { Camera, X } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { toast } from "react-toastify";
import { useAppStore } from "../store/AppContext";

function splitName(fullName) {
  const raw = String(fullName || "").trim().replace(/\s+/g, " ");
  if (!raw) return { lastName: "", firstName: "" };
  const parts = raw.split(" ");
  if (parts.length === 1) return { lastName: "", firstName: parts[0] };
  return { lastName: parts.slice(0, -1).join(" "), firstName: parts.at(-1) || "" };
}

function normalizeGender(value) {
  const v = String(value || "").toLowerCase();
  if (["male", "nam", "m"].includes(v)) return "male";
  if (["female", "nữ", "nu", "f"].includes(v)) return "female";
  return "";
}

function parseDobParts(dob) {
  const raw = String(dob || "").trim();
  if (!raw) return { dd: "", mm: "", yyyy: "" };

  // ISO (yyyy-mm-dd) hoặc dd/mm/yyyy
  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return { yyyy: iso[1], mm: iso[2], dd: iso[3] };
  const vn = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (vn) return { dd: vn[1].padStart(2, "0"), mm: vn[2].padStart(2, "0"), yyyy: vn[3] };
  return { dd: "", mm: "", yyyy: "" };
}

function toIsoDate(dd, mm, yyyy) {
  const d = String(dd || "").trim();
  const m = String(mm || "").trim();
  const y = String(yyyy || "").trim();
  if (!d || !m || !y) return "";
  const dd2 = d.padStart(2, "0");
  const mm2 = m.padStart(2, "0");
  if (!/^\d{2}$/.test(dd2) || !/^\d{2}$/.test(mm2) || !/^\d{4}$/.test(y)) return "";
  const date = new Date(`${y}-${mm2}-${dd2}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return "";
  // check overflow (31/02...)
  const check = date.toISOString().slice(0, 10);
  if (check !== `${y}-${mm2}-${dd2}`) return "";
  return check;
}

export default function ProfilePage() {
  const { user, loadProfile, updateProfile, uploadAvatar } = useAppStore();
  const [submitting, setSubmitting] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const username =
    user?.username ||
    user?.userName ||
    user?.account ||
    user?.handle ||
    user?.email ||
    "";

  const initial = useMemo(() => {
    const fallbackName = [user?.lastName, user?.firstName].filter(Boolean).join(" ").trim();
    const { lastName, firstName } = splitName(user?.name || fallbackName);
    const phone = user?.phone || user?.phoneNumber || user?.mobile || "";
    const gender = normalizeGender(user?.gender);
    const dob = parseDobParts(user?.dateOfBirth || user?.dob || user?.birthday);

    const addr =
      user?.address ||
      user?.shippingAddress ||
      user?.defaultAddress ||
      user?.profile?.address ||
      {};

    const addressText = typeof addr === "string" ? addr : "";
    const city = addr?.city || addr?.province || addr?.state || "";
    const district = addr?.district || addr?.county || "";
    const ward = addr?.ward || addr?.commune || "";
    const street =
      addr?.street ||
      addr?.streetAddress ||
      addr?.addressLine ||
      addr?.line1 ||
      "";

    return {
      lastName,
      firstName,
      phone,
      email: user?.email || "",
      gender,
      dd: dob.dd,
      mm: dob.mm,
      yyyy: dob.yyyy,
      city: city || "",
      district: district || "",
      ward: ward || "",
      street: street || "",
      addressText,
    };
  }, [user]);

  const [form, setForm] = useState(initial);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    setForm(initial);
  }, [initial]);

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  const onSubmit = async (e) => {
    e.preventDefault();
    const lastName = String(form.lastName || "").trim();
    const firstName = String(form.firstName || "").trim();
    if (!firstName) {
      toast.error("Vui lòng nhập tên.");
      return;
    }

    const name = [lastName, firstName].filter(Boolean).join(" ").trim();
    const phone = String(form.phone || "").trim();
    const email = String(form.email || "").trim();
    const gender = form.gender || "";
    const isoDob = toIsoDate(form.dd, form.mm, form.yyyy);

    if (form.dd || form.mm || form.yyyy) {
      if (!isoDob) {
        toast.error("Ngày sinh không hợp lệ.");
        return;
      }
    }

    const city = String(form.city || "").trim();
    const district = String(form.district || "").trim();
    const ward = String(form.ward || "").trim();
    const street = String(form.street || "").trim();

    const addressObject =
      city || district || ward || street
        ? { city, district, ward, street, streetAddress: street, line1: street }
        : undefined;

    const addressString =
      city || district || ward || street
        ? [street, ward, district, city].filter(Boolean).join(", ")
        : undefined;

    const payload = {
      name,
      phone,
      email,
      gender,
      dateOfBirth: isoDob || undefined,
      dob: isoDob || undefined,
      birthday: isoDob || undefined,
      firstName,
      lastName,
      address: addressObject,
      shippingAddress: addressString,
      city,
      district,
      ward,
      street,
    };

    // remove empty strings / undefined
    Object.keys(payload).forEach((k) => {
      if (payload[k] === "" || payload[k] === undefined) delete payload[k];
    });

    setSubmitting(true);
    try {
      await updateProfile(payload);
      toast.success("Cập nhật thông tin thành công.");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Cập nhật thông tin thất bại.");
    } finally {
      setSubmitting(false);
    }
  };

  const currentAvatar =
    avatarPreview ||
    user?.avatar ||
    user?.avatarUrl ||
    user?.profileImage ||
    user?.photoUrl ||
    user?.image ||
    "";

  const handlePickAvatar = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Vui lòng chọn file ảnh hợp lệ.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Ảnh đại diện tối đa 2MB.");
      return;
    }
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    const objectUrl = URL.createObjectURL(file);
    setAvatarFile(file);
    setAvatarPreview(objectUrl);
  };

  const handleCancelAvatar = () => {
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarFile(null);
    setAvatarPreview("");
  };

  const handleUploadAvatar = async () => {
    if (!avatarFile) return;
    setUploadingAvatar(true);
    try {
      await uploadAvatar(avatarFile);
      toast.success("Cập nhật ảnh đại diện thành công");
      handleCancelAvatar();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Cập nhật ảnh đại diện thất bại.");
    } finally {
      setUploadingAvatar(false);
    }
  };

  return (
    <section className="container-main py-10">
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
          <aside className="h-fit overflow-hidden rounded-xl border bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="border-b bg-slate-50 px-4 py-4 dark:border-slate-700 dark:bg-slate-900/40">
              <p className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                {username || "Tài khoản"}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {user?.points != null ? `${user.points} điểm` : "Đã đăng nhập"}
              </p>
            </div>
            <nav className="p-2 text-sm">
              {[
                { to: "/orders", label: "Đơn hàng" },
                { to: "/cart", label: "Giỏ hàng" },
                { to: "/chat", label: "Chat với Admin" },
                { to: "/profile", label: "Thông tin tài khoản" },
              ].map((it) => (
                <NavLink
                  key={it.to}
                  to={it.to}
                  className={({ isActive }) =>
                    `block rounded-lg px-3 py-2.5 font-medium ${
                      isActive
                        ? "bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300"
                        : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700/60"
                    }`
                  }
                  end={it.to === "/profile"}
                >
                  {it.label}
                </NavLink>
              ))}
              <div className="px-3 py-2">
                <Link to="/change-password" className="text-xs font-semibold text-rose-600 hover:underline">
                  Đổi mật khẩu
                </Link>
              </div>
            </nav>
          </aside>

          <div className="rounded-xl border bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">Thông tin tài khoản</h1>
            <p className="mt-1 text-xs text-slate-500">
              Cập nhật họ tên, email và địa chỉ giao hàng mặc định.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
              <div className="relative h-20 w-20 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                {currentAvatar ? (
                  <img src={currentAvatar} alt="avatar" className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full w-full place-items-center text-xs text-slate-400">Avatar</div>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm dark:border-slate-600">
                  <Camera size={16} />
                  Đổi ảnh
                  <input type="file" accept="image/*" className="hidden" onChange={handlePickAvatar} />
                </label>
                <button
                  type="button"
                  onClick={handleUploadAvatar}
                  disabled={!avatarFile || uploadingAvatar}
                  className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {uploadingAvatar ? "Đang tải..." : "Lưu ảnh"}
                </button>
                <button
                  type="button"
                  onClick={handleCancelAvatar}
                  disabled={!avatarFile || uploadingAvatar}
                  className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm dark:border-slate-600 disabled:opacity-60"
                >
                  <X size={14} />
                  Hủy
                </button>
              </div>
            </div>

            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              <Field label="Tên đăng nhập">
                <input
                  value={username}
                  disabled
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/40"
                />
                <p className="mt-1 text-xs text-slate-400">Tên đăng nhập không thể thay đổi.</p>
              </Field>

              <Field label="Họ và tên" required>
                <input
                  value={[form.lastName, form.firstName].filter(Boolean).join(" ")}
                  onChange={(e) => {
                    const next = e.target.value;
                    const { lastName, firstName } = splitName(next);
                    setForm((p) => ({ ...p, lastName, firstName }));
                  }}
                  placeholder="Nhập họ và tên"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-rose-500 dark:border-slate-600 dark:bg-slate-900"
                />
              </Field>

              <Field label="Email" required>
                <input
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="Nhập email"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-rose-500 dark:border-slate-600 dark:bg-slate-900"
                />
              </Field>

              <Field label="Số điện thoại">
                <input
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="Nhập số điện thoại"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-rose-500 dark:border-slate-600 dark:bg-slate-900"
                />
              </Field>

              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Tỉnh / Thành phố">
                  <input
                    value={form.city}
                    onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                    placeholder="Nhập tỉnh/thành phố"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-rose-500 dark:border-slate-600 dark:bg-slate-900"
                  />
                </Field>
                <Field label="Quận / Huyện">
                  <input
                    value={form.district}
                    onChange={(e) => setForm((p) => ({ ...p, district: e.target.value }))}
                    placeholder="Nhập quận/huyện"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-rose-500 dark:border-slate-600 dark:bg-slate-900"
                  />
                </Field>
              </div>

              <Field label="Phường / Xã">
                <input
                  value={form.ward}
                  onChange={(e) => setForm((p) => ({ ...p, ward: e.target.value }))}
                  placeholder="Nhập phường/xã"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-rose-500 dark:border-slate-600 dark:bg-slate-900"
                />
              </Field>

              <Field label="Số nhà, tên đường">
                <input
                  value={form.street}
                  onChange={(e) => setForm((p) => ({ ...p, street: e.target.value }))}
                  placeholder="Nhập số nhà, tên đường"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-rose-500 dark:border-slate-600 dark:bg-slate-900"
                />
              </Field>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center rounded-md bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
                >
                  {submitting ? "Đang lưu..." : "Lưu thay đổi"}
                </button>
              </div>
            </form>
          </div>
      </div>
    </section>
  );
}

function Field({ label, required = false, children }) {
  return (
    <div className="grid gap-2 md:grid-cols-[140px_1fr] md:items-center">
      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
        {label}
        {required ? <span className="text-rose-600"> *</span> : null}
      </label>
      <div>{children}</div>
    </div>
  );
}
