import Footer from "../components/Footer";

export default function MainLayout({ children }) {
  return (
    <div className="min-h-screen">
      {children}
      <Footer />
    </div>
  );
}
