import MainLayout from "../layouts/MainLayout";
import { useAppStore } from "../store/AppContext";

export default function ProfilePage() {
  const { user } = useAppStore();

  return (
    <MainLayout>
      <section className="container-main py-12">
        <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-slate-800">
          <h1 className="mb-5 text-3xl font-bold">Tai khoan cua toi</h1>
          <div className="space-y-2 text-slate-600 dark:text-slate-300">
            <p>
              <span className="font-semibold">Ten:</span> {user?.name || "-"}
            </p>
            <p>
              <span className="font-semibold">Email:</span> {user?.email || "-"}
            </p>
            <p>
              <span className="font-semibold">Vai tro:</span> {user?.role || "user"}
            </p>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
