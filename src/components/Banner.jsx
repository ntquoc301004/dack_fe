import { useEffect, useMemo, useState } from "react";

export default function Banner({ keyword, onKeywordChange }) {
  const banners = useMemo(
    () => [
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=1600&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1516979187457-637abb4f9353?q=80&w=1600&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?q=80&w=1600&auto=format&fit=crop",
    ],
    []
  );
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % banners.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [banners.length]);

  return (
    <section className="relative">
      <div className="relative h-[410px] overflow-hidden md:h-[460px]">
        <img
          src={banners[active]}
          alt="banner"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/15" />
        <div className="container-main absolute inset-0 flex flex-col items-center justify-center pt-8 text-center">
          <p className="text-xs tracking-[0.35em] text-white/90">WELCOME TO BOOK STORE</p>
          <h1 className="mt-3 text-4xl font-extrabold text-white drop-shadow md:text-6xl">BOOK SEARCH</h1>
          <div className="mt-6 flex w-full max-w-3xl items-center overflow-hidden rounded-md bg-white shadow-xl">
            <input
              value={keyword}
              onChange={(e) => onKeywordChange(e.target.value)}
              placeholder="Tìm sách yêu thích của bạn..."
              className="h-11 w-full px-4 text-sm outline-none"
            />
            <button type="button" className="h-11 bg-rose-500 px-5 text-sm font-semibold text-white">
              Go
            </button>
          </div>
        </div>
        <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
          {banners.map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setActive(index)}
              className={`h-2 w-6 rounded-full ${active === index ? "bg-white" : "bg-white/50"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
