const generatePageHome = {
  name: "generatePageHome",
  description:
    "Generate a complete Home page React component that composes Navbar, Banner, CategoryList, ProductGrid and loads data from API services.",
  execute(input = {}) {
    const componentName = input.componentName || "HomePage";
    const navbarImport = input.navbarImport || "../components/Navbar";
    const bannerImport = input.bannerImport || "../components/Banner";
    const categoryImport = input.categoryImport || "../components/CategoryList";
    const gridImport = input.gridImport || "../components/ProductGrid";
    const serviceImport = input.serviceImport || "../services/apiService";
    const serviceName = input.serviceName || "apiService";

    return `import React, { useCallback, useEffect, useMemo, useState } from "react";
import Navbar from "${navbarImport}";
import Banner from "${bannerImport}";
import CategoryList from "${categoryImport}";
import ProductGrid from "${gridImport}";
import { ${serviceName} } from "${serviceImport}";

export default function ${componentName}() {
  const [keyword, setKeyword] = useState("");
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadingBooks, setLoadingBooks] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      setLoadingBooks(true);
      const [bookRes, categoryRes] = await Promise.all([
        ${serviceName}.getBooks(),
        ${serviceName}.getCategories(),
      ]);

      setBooks(bookRes?.data?.data || bookRes?.data || []);
      setCategories(categoryRes?.data?.data || categoryRes?.data || []);
    } catch (error) {
      // In production, replace by real logger and user-facing error UI.
      console.error("Failed to fetch home data:", error);
    } finally {
      setLoadingBooks(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredBooks = useMemo(() => {
    if (!keyword.trim()) return books;
    const lowerKeyword = keyword.toLowerCase();
    return books.filter((book) =>
      String(book.title || "").toLowerCase().includes(lowerKeyword)
    );
  }, [books, keyword]);

  const handleAddToCart = useCallback((product) => {
    // Connect to cart state/store (Redux/Zustand/Context) when available.
    console.log("Add to cart:", product);
  }, []);

  return (
    <main className="min-h-screen bg-gray-50">
      <Navbar
        keyword={keyword}
        onSearchChange={setKeyword}
        onSearchSubmit={setKeyword}
      />
      <Banner />
      <CategoryList categories={categories} />
      <ProductGrid
        products={filteredBooks}
        loading={loadingBooks}
        onAddToCart={handleAddToCart}
      />
    </main>
  );
}
`;
  },
};

module.exports = generatePageHome;
