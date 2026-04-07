const generateBanner = {
  name: "generateBanner",
  description:
    "Generate a large top-page banner/slider React component with auto slide behavior for marketplace-style homepages.",
  execute(input = {}) {
    const componentName = input.componentName || "Banner";
    const autoSlideMs = Number(input.autoSlideMs) > 0 ? Number(input.autoSlideMs) : 3500;

    return `import React, { useEffect, useMemo, useState } from "react";

export default function ${componentName}({ banners = [] }) {
  const fallbackBanners = useMemo(
    () => [
      { id: "1", image: "https://picsum.photos/1200/350?random=11", alt: "Banner 1" },
      { id: "2", image: "https://picsum.photos/1200/350?random=12", alt: "Banner 2" },
      { id: "3", image: "https://picsum.photos/1200/350?random=13", alt: "Banner 3" },
    ],
    []
  );

  const data = banners.length ? banners : fallbackBanners;
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!data.length) return undefined;

    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % data.length);
    }, ${autoSlideMs});

    return () => clearInterval(timer);
  }, [data.length]);

  return (
    <section className="mx-auto mt-4 w-full max-w-7xl px-4">
      <div className="relative overflow-hidden rounded-xl">
        <img
          src={data[active]?.image}
          alt={data[active]?.alt || "Banner"}
          className="h-[180px] w-full object-cover sm:h-[240px] md:h-[320px]"
        />

        <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2">
          {data.map((item, index) => (
            <button
              key={item.id || index}
              type="button"
              onClick={() => setActive(index)}
              className={\`h-2 w-2 rounded-full transition \${
                active === index ? "bg-white" : "bg-white/50"
              }\`}
              aria-label={\`Chọn banner \${index + 1}\`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
`;
  },
};

module.exports = generateBanner;
