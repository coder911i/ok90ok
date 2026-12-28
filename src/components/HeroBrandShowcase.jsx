import { useEffect, useState } from "react";

const HERO_BACKDROPS = [
  {
    src: "/src/assets/images/brand/orig/produstt.webp",
    alt: "Authentic AstroLogical Solutions Rudraksha collection"
  },
  {
    src: "/src/assets/images/brand/Sacred-Yantra.webp",
    alt: "Sacred Yantras and brass puja essentials"
  },
  {
    src: "/src/assets/images/brand/tulsi-banner.webp",
    alt: "Pure Vrindavan Tulsi malas and devotional offerings"
  },
  {
    src: "/src/assets/images/brand/Rudraksh-Guide-Mar-22-Web.webp",
    alt: "Natural Nepal Rudraksha guide"
  }
];

const FLOATING_PRODUCTS = [
  {
    src: "/src/assets/images/products/5-mukhi-rudraksh.webp",
    label: "5 Mukhi Rudraksh",
    posClass: "top-8 left-6 xl:left-12 w-[92px] h-[92px] xl:w-[110px] xl:h-[110px] stick-float"
  },
  {
    src: "/src/assets/images/products/dakshinavarti-shankh.webp",
    label: "Dakshinavarti Shankh",
    posClass: "bottom-8 left-8 xl:left-16 w-[88px] h-[88px] xl:w-[104px] xl:h-[104px] stick-float-slow"
  },
  {
    src: "/src/assets/images/products/pure-tulsi-maala.webp",
    label: "Pure Tulsi Maala",
    posClass: "top-8 right-6 xl:right-12 w-[92px] h-[92px] xl:w-[110px] xl:h-[110px] stick-float-slow"
  },
  {
    src: "/src/assets/images/products/narmadeshwer-shivling.webp",
    label: "Narmadeshwar Shivling",
    posClass: "bottom-8 right-8 xl:right-16 w-[88px] h-[88px] xl:w-[104px] xl:h-[104px] stick-float"
  }
];

const HeroBrandShowcase = () => {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_BACKDROPS.length);
    }, 5200);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden select-none pointer-events-none">
      {/* Smooth crossfading authentic website banners */}
      {HERO_BACKDROPS.map((item, idx) => (
        <img
          key={item.src}
          src={item.src}
          alt={item.alt}
          loading={idx === 0 ? "eager" : "lazy"}
          decoding="async"
          className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-[1400ms] ease-out ${
            activeSlide === idx ? "opacity-45 scale-[1.03]" : "opacity-0 scale-100"
          }`}
        />
      ))}

      {/* Subtle corner product showcase frames on desktop screens */}
      <div className="hidden lg:block absolute inset-0 max-w-[1360px] mx-auto">
        {FLOATING_PRODUCTS.map((item) => (
          <div
            key={item.label}
            className={`absolute rounded-full p-2 bg-white/85 backdrop-blur-md border border-[#C3A362]/70 shadow-[0_14px_34px_-14px_rgba(34,28,24,0.32)] flex items-center justify-center ${item.posClass}`}
          >
            <img
              src={item.src}
              alt={item.label}
              loading="lazy"
              decoding="async"
              className="w-full h-full rounded-full object-contain"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export { HeroBrandShowcase };
