import { useNavigate } from "react-router-dom";
import ProductCard from "./ProductCard";
import SkeletonCard from "./SkeletonCard";

export default function ProductGrid({ books = [], loading, onAddToCart }) {
  const navigate = useNavigate();

  return (
    <section className="py-2">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {loading
          ? Array.from({ length: 10 }).map((_, index) => <SkeletonCard key={index} />)
          : books.map((book) => (
              <ProductCard
                key={book._id || book.id}
                book={book}
                onAddToCart={onAddToCart}
                onViewDetail={(item) => navigate(`/books/${item._id || item.id}`)}
              />
            ))}
      </div>
    </section>
  );
}
