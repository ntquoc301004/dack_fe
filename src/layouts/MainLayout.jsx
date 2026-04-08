import { useState } from "react";
import StoreHeader from "../components/StoreHeader";
import { useAppStore } from "../store/AppContext";
import Footer from "../components/Footer";

export default function MainLayout({ children, headerProps = {} }) {
  const { cart, darkMode, toggleDarkMode } = useAppStore();
  const [keyword, setKeyword] = useState("");
  const cartCount = cart.reduce((sum, item) => sum + Number(item.quantity || 1), 0);

  return (
    <div className="min-h-screen">
      <StoreHeader
        keyword={headerProps.keyword ?? keyword}
        onKeywordChange={headerProps.onKeywordChange ?? setKeyword}
        cartCount={headerProps.cartCount ?? cartCount}
        darkMode={headerProps.darkMode ?? darkMode}
        onToggleDarkMode={headerProps.onToggleDarkMode ?? toggleDarkMode}
      />
      {children}
      <Footer />
    </div>
  );
}
