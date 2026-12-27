import React, { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { formatINR } from "../data/seedData";
import { CornerMandala } from "./ShopByRashiBanner";
import { SmartImage } from "./SmartImage";

const MUKHI_GOALS = [
  { id: "peace", label: "Peace & Mental Calm", mukhi: 5, desc: "Panchmukhi for Guru wisdom" },
  { id: "wealth", label: "Wealth & Prosperity", mukhi: 7, desc: "Saptamukhi for Mahalakshmi" },
  { id: "career", label: "Leadership & Authority", mukhi: 1, desc: "Ekamukhi for Surya energy" },
  { id: "health", label: "Healing & Vitality", mukhi: 3, desc: "Tinmukhi for Agni balance" },
  { id: "focus", label: "Wisdom & Focus", mukhi: 6, desc: "Chahmukhi for Kartikeya grace" }
];

const MULANK_PLANET_KEYWORDS = {
  1: /surya|sun|ruby|1 mukhi|ekamukhi|rudraksh/i,
  2: /chandra|moon|pearl|shankh|2 mukhi/i,
  3: /guru|jupiter|pukhraj|yellow sapphire|5 mukhi|shaligram/i,
  4: /rahu|gomed|8 mukhi|rudraksh/i,
  5: /budh|mercury|emerald|panna|4 mukhi|tulsi/i,
  6: /shukra|venus|6 mukhi|crystal|quartz|rose|bracelet/i,
  7: /ketu|9 mukhi|yantra|cat/i,
  8: /shani|saturn|neelam|blue sapphire|7 mukhi|karungali/i,
  9: /mangal|mars|coral|moonga|3 mukhi|shivling/i
};

export const HomepageCalculatorsSection = ({
  products,
  onOpenProduct,
  onAddToCart,
  onQuickView,
  navigate
}) => {
  const [activeTab, setActiveTab] = useState("rudraksha");

  /* Rudraksha Calculator State */
  const [selectedGoal, setSelectedGoal] = useState("peace");
  const [calculatedMukhi, setCalculatedMukhi] = useState(5);

  const goalToMukhiMap = {
    peace: 5,
    wealth: 7,
    career: 1,
    health: 3,
    focus: 6
  };

  const handleGoalSelect = (goal) => {
    setSelectedGoal(goal);
    setCalculatedMukhi(goalToMukhiMap[goal] || 5);
  };

  /* Numerology Calculator State */
  const [birthDay, setBirthDay] = useState(15);
  const [birthMonth, setBirthMonth] = useState(8);
  const [birthYear, setBirthYear] = useState(1994);
  const [calculatedMulank, setCalculatedMulank] = useState(6);
  const [calculatedBhagyank, setCalculatedBhagyank] = useState(9);
  const [numerologyCalculated, setNumerologyCalculated] = useState(false);

  const calculateNumerology = (e) => {
    e?.preventDefault();
    let dSum = String(birthDay)
      .split("")
      .reduce((s, c) => s + parseInt(c || 0, 10), 0);
    while (dSum > 9) {
      dSum = String(dSum)
        .split("")
        .reduce((s, c) => s + parseInt(c || 0, 10), 0);
    }
    const mul = dSum === 0 ? 1 : dSum;

    const fullStr = `${birthDay}${birthMonth}${birthYear}`;
    let fSum = fullStr.split("").reduce((s, c) => s + parseInt(c || 0, 10), 0);
    while (fSum > 9) {
      fSum = String(fSum)
        .split("")
        .reduce((s, c) => s + parseInt(c || 0, 10), 0);
    }
    const bhg = fSum === 0 ? 1 : fSum;

    setCalculatedMulank(mul);
    setCalculatedBhagyank(bhg);
    setNumerologyCalculated(true);
  };

  /* Recommended Products matching calculation */
  const recommendedProducts = useMemo(() => {
    if (!products || products.length === 0) return [];
    const published = products.filter((p) => p.publishStatus === "published");
    const matchesText = (p, rx) =>
      rx.test(
        [
          p.name || p.title || "",
          p.subtitle || "",
          p.category || "",
          p.graha || "",
          ...(p.tags || []),
          ...(p.variants || []).map((v) => v.label || "")
        ].join(" ")
      );

    if (activeTab === "rudraksha") {
      const exactMukhiRx = new RegExp(`\\b${calculatedMukhi}\\s*mukhi`, "i");
      const exactMatches = published.filter((p) => matchesText(p, exactMukhiRx));
      const rudrakshMatches = published.filter(
        (p) => !exactMatches.includes(p) && /rudraksh|mala|bracelet/i.test(`${p.category} ${p.name}`)
      );
      const combined = [...exactMatches, ...rudrakshMatches];
      return combined.length > 0 ? combined.slice(0, 3) : published.slice(0, 3);
    }

    const planetRx = MULANK_PLANET_KEYWORDS[calculatedMulank] || /gemstone|sapphire|bracelet|yantra/i;
    const directMatches = published.filter((p) => matchesText(p, planetRx));
    const fallbackMatches = published.filter(
      (p) => !directMatches.includes(p) && /gemstone|bracelet|yantra|crystal|rudraksh/i.test(`${p.category} ${p.name}`)
    );
    const combined = [...directMatches, ...fallbackMatches];
    return combined.length > 0 ? combined.slice(0, 3) : published.slice(0, 3);
  }, [products, activeTab, calculatedMukhi, calculatedMulank]);

  return (
    <section className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="relative overflow-hidden rounded-[22px] bg-[#FDF9F1] border border-[#DFCEB0] p-6 sm:p-10 shadow-[0_14px_38px_-18px_rgba(34,28,24,0.16)]">
        {/* Corner Mandala accents matching Shop by Rashi */}
        <CornerMandala className="hidden sm:block absolute -top-12 -left-12 w-32 h-32 opacity-35 pointer-events-none" />
        <CornerMandala className="hidden sm:block absolute -top-12 -right-12 w-32 h-32 -scale-x-100 opacity-35 pointer-events-none" />

        {/* Section Header */}
        <div className="relative z-10 flex flex-col items-center text-center gap-2 mb-8">
          <div className="font-label text-[11px] uppercase tracking-[0.14em] text-[#8B4726] font-semibold">
            Vedic Guidance Tools
          </div>
          <h2 className="font-headline text-[30px] sm:text-[38px] leading-tight font-normal text-[#221C18]">
            Discover Your <em className="italic text-[#8B4726]">Sacred Alignment</em>
          </h2>
          <p className="font-body text-[13.5px] sm:text-[14.5px] text-[#5E554D] max-w-2xl leading-relaxed">
            Select your primary life intention or enter your date of birth to explore matching Rudraksh Mukhis, Mulank insights, and authentic store recommendations.
          </p>

          {/* Equal-size centered Tab Switcher Buttons */}
          <div className="mx-auto w-full max-w-[520px] grid grid-cols-2 gap-1.5 p-1.5 bg-[#EADCC8] rounded-full mt-4">
            <button
              type="button"
              onClick={() => setActiveTab("rudraksha")}
              className={`w-full py-2.5 px-3 rounded-full font-label text-[11.5px] sm:text-[12px] font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer flex items-center justify-center text-center whitespace-nowrap ${
                activeTab === "rudraksha"
                  ? "bg-[#8B4726] text-white shadow-xs"
                  : "bg-white/80 text-[#221C18] hover:bg-white"
              }`}
            >
              Rudraksha Mukhi
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("numerology")}
              className={`w-full py-2.5 px-3 rounded-full font-label text-[11.5px] sm:text-[12px] font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer flex items-center justify-center text-center whitespace-nowrap ${
                activeTab === "numerology"
                  ? "bg-[#8B4726] text-white shadow-xs"
                  : "bg-white/80 text-[#221C18] hover:bg-white"
              }`}
            >
              Numerology &amp; Mulank
            </button>
          </div>
        </div>

        {/* Calculator Body Grid */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Side: Interactive Input */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            {activeTab === "rudraksha" ? (
              <div className="flex flex-col gap-5 bg-white rounded-[18px] p-5 sm:p-7 border border-[#DFCEB0] shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-headline text-[21px] sm:text-[23px] font-normal text-[#221C18]">
                    Select Your Intention
                  </h3>
                  <span className="font-label text-[11.5px] px-3 py-1 rounded-full bg-[#F5EFE4] border border-[#DFCEB0] text-[#8B4726] font-semibold whitespace-nowrap">
                    Recommended: {calculatedMukhi} Mukhi
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {MUKHI_GOALS.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleGoalSelect(item.id)}
                      className={`text-left p-4 rounded-[14px] border transition-colors cursor-pointer flex flex-col gap-1 ${
                        idx === MUKHI_GOALS.length - 1 ? "sm:col-span-2 sm:w-[calc(50%-0.375rem)] sm:mx-auto" : ""
                      } ${
                        selectedGoal === item.id
                          ? "bg-[#8B4726] text-white border-[#8B4726] shadow-sm"
                          : "bg-[#FDFBF5] hover:bg-[#F5EFE4] text-[#221C18] border-[#E8DEC9]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-[13px] font-semibold">{item.label}</span>
                        <span
                          className={`text-[11px] font-label font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0 ${
                            selectedGoal === item.id
                              ? "bg-white text-[#8B4726]"
                              : "bg-[#F5EFE4] text-[#8B4726] border border-[#DFCEB0]"
                          }`}
                        >
                          {item.mukhi} Mukhi
                        </span>
                      </div>
                      <span
                        className={`font-body text-[12px] ${
                          selectedGoal === item.id ? "text-white/90" : "text-[#5E554D]"
                        }`}
                      >
                        {item.desc}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-5 bg-white rounded-[18px] p-5 sm:p-7 border border-[#DFCEB0] shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-headline text-[21px] sm:text-[23px] font-normal text-[#221C18]">
                    Enter Your Date of Birth
                  </h3>
                  {numerologyCalculated && (
                    <span className="font-label text-[11.5px] px-3 py-1 rounded-full bg-[#F5EFE4] border border-[#DFCEB0] text-[#8B4726] font-semibold whitespace-nowrap">
                      Mulank {calculatedMulank} · Bhagyank {calculatedBhagyank}
                    </span>
                  )}
                </div>

                <form onSubmit={calculateNumerology} className="flex flex-col gap-5">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <label className="font-label text-[11px] uppercase tracking-wider text-[#5E554D] font-semibold">
                        Day (1–31)
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="31"
                        value={birthDay}
                        onChange={(e) => setBirthDay(parseInt(e.target.value || 1, 10))}
                        className="w-full bg-[#FDFBF5] border border-[#DFCEB0] rounded-[12px] px-3.5 py-2.5 font-mono text-base font-semibold text-[#221C18] focus:outline-none focus:border-[#8B4726]"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="font-label text-[11px] uppercase tracking-wider text-[#5E554D] font-semibold">
                        Month (1–12)
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="12"
                        value={birthMonth}
                        onChange={(e) => setBirthMonth(parseInt(e.target.value || 1, 10))}
                        className="w-full bg-[#FDFBF5] border border-[#DFCEB0] rounded-[12px] px-3.5 py-2.5 font-mono text-base font-semibold text-[#221C18] focus:outline-none focus:border-[#8B4726]"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="font-label text-[11px] uppercase tracking-wider text-[#5E554D] font-semibold">
                        Year
                      </label>
                      <input
                        type="number"
                        min="1940"
                        max="2025"
                        value={birthYear}
                        onChange={(e) => setBirthYear(parseInt(e.target.value || 1990, 10))}
                        className="w-full bg-[#FDFBF5] border border-[#DFCEB0] rounded-[12px] px-3.5 py-2.5 font-mono text-base font-semibold text-[#221C18] focus:outline-none focus:border-[#8B4726]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-full bg-[#8B4726] hover:bg-[#70381C] text-white py-3 font-label text-[12px] font-semibold uppercase tracking-[0.07em] transition-colors cursor-pointer"
                  >
                    Calculate Numbers &amp; Matches →
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Right Side: Personalized Catalog Recommendations */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3 border-b border-[#DFCEB0] pb-3">
              <div>
                <span className="font-label text-[10.5px] uppercase tracking-[0.14em] text-[#8B4726] font-semibold block">
                  Catalog Recommendations
                </span>
                <h3 className="font-headline text-[21px] sm:text-[24px] font-normal text-[#221C18]">
                  {activeTab === "rudraksha"
                    ? `Recommended Beads for ${calculatedMukhi} Mukhi`
                    : `Recommended Items for Mulank ${calculatedMulank}`}
                </h3>
              </div>
              <span className="font-label text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8B4726] bg-[#F5EFE4] border border-[#DFCEB0] px-3 py-1 rounded-full whitespace-nowrap shrink-0">
                {recommendedProducts.length} Matches
              </span>
            </div>

            <div className="flex flex-col gap-3.5">
              {recommendedProducts.map((prod) => {
                const productTitle = prod.name || prod.title;
                const productMrp = prod.mrp ?? prod.originalPrice;
                const outOfStock = prod.stock <= 0 || prod.stockStatus === "out_of_stock";
                const hasVariants = (prod.variants?.length ?? 0) > 1;
                const hasRequiredOptions = Boolean(prod.customOptions?.some((o) => o.required));

                return (
                  <div
                    key={prod.id}
                    className="relative group bg-white rounded-[16px] border-[1.5px] border-[#DFCEB0] hover:border-[#C3A362] p-3.5 sm:p-4 flex flex-col sm:flex-row items-center gap-4 transition-all hover:shadow-[0_12px_28px_-14px_rgba(139,71,38,0.2)]"
                  >
                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-[12px] bg-[#FDFBF5] overflow-hidden shrink-0 relative border border-[#E6D7BE] p-1.5 flex items-center justify-center">
                      <SmartImage
                        imageKey={prod.imageKey}
                        src={prod.imageUrl}
                        strictSrc={Boolean(prod.imageUrl)}
                        alt={productTitle}
                        className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col gap-1.5 text-center sm:text-left w-full">
                      <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2">
                        <span className="font-label text-[10px] uppercase tracking-[0.09em] text-[#8B4726] font-semibold">
                          {prod.category}
                        </span>
                        <span className="font-body text-[14.5px] font-bold text-[#6E240E] tabular-nums">
                          {formatINR(prod.price)}
                          {productMrp > prod.price && (
                            <span className="font-mono text-[11px] text-[#8A7F74] line-through ml-1.5 font-normal">
                              {formatINR(productMrp)}
                            </span>
                          )}
                        </span>
                      </div>

                      <h4
                        onClick={() => onOpenProduct(prod.id)}
                        className="font-headline text-[16px] font-semibold text-[#221C18] hover:text-[#8B4726] cursor-pointer transition-colors truncate"
                      >
                        {productTitle}
                      </h4>

                      <p className="font-body text-[12px] text-[#6B6057] line-clamp-2 leading-snug">
                        {prod.subtitle || prod.description || "Authentic hand-selected spiritual item with clear origin disclosure."}
                      </p>

                      {/* Identical button layout & style to HomePage ProductCard */}
                      <div className="flex items-center gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => onQuickView(prod)}
                          className="flex-1 min-w-0 h-[36px] px-3 text-[10.5px] sm:text-[11px] font-label font-semibold tracking-[0.06em] uppercase border border-[#C3A362] text-[#6E240E] bg-white hover:bg-[#8B4726] hover:border-[#8B4726] hover:text-white transition-colors rounded-full whitespace-nowrap cursor-pointer"
                        >
                          QUICK VIEW
                        </button>
                        {!outOfStock && !hasVariants && !hasRequiredOptions && (
                          <button
                            type="button"
                            onClick={() => onAddToCart(prod.id)}
                            aria-label={`Add ${productTitle} to cart`}
                            title="Add to Cart"
                            className="w-[36px] h-[36px] rounded-full border border-[#DFCEB0] bg-[#FDFBF5] hover:bg-[#8B4726] hover:border-[#8B4726] hover:text-white text-[#6E240E] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                              add_shopping_cart
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => navigate("shop")}
                className="font-label text-[12px] font-semibold uppercase tracking-[0.07em] text-[#221C18] hover:text-[#8B4726] inline-flex items-center gap-1.5 border-b border-[#C3A362] hover:border-[#8B4726] pb-0.5 transition-colors cursor-pointer"
              >
                Explore Complete Store Catalog <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
