import React from "react";
import { ArrowRight } from "lucide-react";
import { CornerMandala, StarSparkle } from "./ShopByRashiBanner";
const HawanStickArt = () => <svg viewBox="0 0 112 96" className="w-full h-full overflow-visible" fill="none" aria-hidden="true">
    {
  /* Rising sacred smoke wisps */
}
    <path
  d="M46 34 C42 26, 50 20, 46 11"
  stroke="#C3A362"
  strokeWidth="1.3"
  strokeLinecap="round"
  className="stick-wisp"
/>
    <path
  d="M66 32 C70 24, 62 18, 66 9"
  stroke="#C3A362"
  strokeWidth="1.3"
  strokeLinecap="round"
  className="stick-wisp stick-wisp-delay"
/>
    {
  /* Twinkling sparks */
}
    <path d="M29 22 L30.8 25.2 L34 27 L30.8 28.8 L29 32 L27.2 28.8 L24 27 L27.2 25.2 Z" fill="#C3A362" className="stick-twinkle" />
    <path d="M84 30 L85.3 32.3 L87.6 33.6 L85.3 34.9 L84 37.2 L82.7 34.9 L80.4 33.6 L82.7 32.3 Z" fill="#C3A362" className="stick-twinkle stick-twinkle-delay" />
    {
  /* Sacred stepped flame */
}
    <g className="stick-flame">
      <path
  d="M56 18 C64 28, 69 36, 65 47 C62 52, 50 52, 47 47 C43 36, 48 28, 56 18 Z"
  fill="#EED9A8"
  stroke="#8B4726"
  strokeWidth="1.6"
  strokeLinejoin="round"
/>
      <path
  d="M56 29 C60 35, 62 40, 59.5 45.5 C58 48, 54 48, 52.5 45.5 C50 40, 52 35, 56 29 Z"
  fill="#8B4726"
  opacity="0.82"
/>
    </g>
    {
  /* Stepped copper/stone hawan kund */
}
    <path d="M24 52 H88 L81 63 H31 L24 52 Z" fill="#FDFBF5" stroke="#221C18" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M31 63 H81 L76 73 H36 L31 63 Z" fill="#F5EFE4" stroke="#221C18" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M36 73 H76 L72 81 H40 L36 73 Z" fill="#EBDDC3" stroke="#221C18" strokeWidth="1.6" strokeLinejoin="round" />
    {
  /* Subtle base ornament */
}
    <path d="M18 81 H94" stroke="#C3A362" strokeWidth="1.4" strokeLinecap="round" />
    <circle cx="56" cy="57.5" r="2.2" fill="#8B4726" />
    <circle cx="44" cy="57.5" r="1.4" fill="#C3A362" />
    <circle cx="68" cy="57.5" r="1.4" fill="#C3A362" />
  </svg>;
const MalaStickArt = () => <svg viewBox="0 0 112 96" className="w-full h-full overflow-visible" fill="none" aria-hidden="true">
    {
  /* Breathing aura rings */
}
    <circle cx="56" cy="42" r="29" stroke="#C3A362" strokeWidth="1" strokeDasharray="3 4" className="stick-ripple" />
    <circle cx="56" cy="42" r="24" stroke="#8B4726" strokeWidth="0.9" opacity="0.35" className="stick-ripple stick-ripple-delay" />
    {
  /* Gentle swaying mala loop */
}
    <g className="stick-sway">
      {[
  [56, 15],
  [66, 17],
  [74, 23],
  [79, 32],
  [80, 42],
  [76, 51],
  [69, 59],
  [60, 64],
  [52, 64],
  [43, 59],
  [36, 51],
  [32, 42],
  [33, 32],
  [38, 23],
  [46, 17]
].map(([cx, cy], idx) => <circle
  key={idx}
  cx={cx}
  cy={cy}
  r={idx === 0 ? 4.2 : 3.2}
  fill={idx % 2 === 0 ? "#EED9A8" : "#FDFBF5"}
  stroke="#221C18"
  strokeWidth="1.4"
/>)}
      {
  /* Guru bead + tassel */
}
      <circle cx="56" cy="69.5" r="4" fill="#8B4726" stroke="#221C18" strokeWidth="1.4" />
      <path d="M56 73.5 V86" stroke="#8B4726" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M56 77 L50 85 M56 77 L62 85" stroke="#C3A362" strokeWidth="1.3" strokeLinecap="round" />
    </g>
    {
  /* Tiny botanical sprigs left/right */
}
    <path d="M18 68 C22 61, 24 55, 22 48" stroke="#C3A362" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M94 68 C90 61, 88 55, 90 48" stroke="#C3A362" strokeWidth="1.2" strokeLinecap="round" />
  </svg>;
const MistStickArt = () => <svg viewBox="0 0 112 96" className="w-full h-full overflow-visible" fill="none" aria-hidden="true">
    {
  /* Animated mist spray droplets */
}
    <circle cx="66" cy="24" r="2.2" fill="#C3A362" className="stick-mist" />
    <circle cx="72" cy="18" r="1.6" fill="#8B4726" className="stick-mist stick-mist-delay" />
    <circle cx="78" cy="27" r="1.9" fill="#C3A362" className="stick-mist stick-mist-delay-2" />
    <path d="M62 28 C72 23, 81 24, 88 21" stroke="#C3A362" strokeWidth="1.2" strokeDasharray="2 3" strokeLinecap="round" className="stick-wisp" />
    <path d="M63 32 C74 30, 82 33, 90 30" stroke="#8B4726" strokeWidth="1" strokeDasharray="2 3" strokeLinecap="round" opacity="0.6" className="stick-wisp stick-wisp-delay" />
    {
  /* Minimalist apothecary mist bottle */
}
    <g className="stick-float">
      <rect x="44" y="19" width="14" height="9" rx="2" fill="#EED9A8" stroke="#221C18" strokeWidth="1.5" />
      <path d="M58 22.5 H62 V24.5 H58" fill="#8B4726" />
      <rect x="47" y="28" width="8" height="6" fill="#FDFBF5" stroke="#221C18" strokeWidth="1.4" />
      <path
  d="M36 42 C36 37, 40 34, 45 34 H57 C62 34, 66 37, 66 42 V75 C66 79, 63 82, 59 82 H43 C39 82, 36 79, 36 75 V42 Z"
  fill="#FDFBF5"
  stroke="#221C18"
  strokeWidth="1.6"
/>
      <rect x="40.5" y="48" width="21" height="22" rx="2" fill="#F5EFE4" stroke="#C3A362" strokeWidth="1.2" />
      {
  /* Sacred lotus glyph on bottle label */
}
      <path d="M51 53 C54 57, 54 61, 51 64 C48 61, 48 57, 51 53 Z" stroke="#8B4726" strokeWidth="1.2" fill="#EED9A8" />
      <path d="M44 64 H58" stroke="#8B4726" strokeWidth="1.1" strokeLinecap="round" />
    </g>
    {
  /* Subtle botanical leaf left */
}
    <path d="M23 76 C22 62, 26 51, 31 44" stroke="#221C18" strokeWidth="1.3" strokeLinecap="round" opacity="0.65" />
    <path d="M23 64 C18 61, 16 56, 18 53 C22 55, 24 59, 23 64 Z" fill="#EED9A8" stroke="#8B4726" strokeWidth="1" />
  </svg>;
const RudrakshStickArt = () => <svg viewBox="0 0 112 96" className="w-full h-full overflow-visible" fill="none" aria-hidden="true">
    {
  /* Radiating aura rings */
}
    <circle cx="56" cy="48" r="28" stroke="#C3A362" strokeWidth="1.1" className="stick-ripple" />
    <circle cx="56" cy="48" r="35" stroke="#8B4726" strokeWidth="0.9" opacity="0.5" className="stick-ripple stick-ripple-delay" />
    {
  /* Subtle orbiting energy dots */
}
    <g className="stick-orbit">
      <circle cx="56" cy="14" r="2.2" fill="#C3A362" />
      <circle cx="56" cy="82" r="2" fill="#8B4726" />
      <circle cx="22" cy="48" r="1.8" fill="#C3A362" />
      <circle cx="90" cy="48" r="1.8" fill="#8B4726" />
    </g>
    {
  /* 5-Mukhi Rudraksha stick-art bead */
}
    <g className="stick-float">
      <circle cx="56" cy="48" r="20" fill="#EED9A8" stroke="#221C18" strokeWidth="1.7" />
      {
  /* Top & bottom cap */
}
      <circle cx="56" cy="48" r="4.5" fill="#FDFBF5" stroke="#8B4726" strokeWidth="1.4" />
      {
  /* 5 natural mukhi cleft lines */
}
      <path d="M56 28 V43.5" stroke="#221C18" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M75 41.5 L60.3 46.6" stroke="#221C18" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M67.8 64.2 L58.6 51.6" stroke="#221C18" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M44.2 64.2 L53.4 51.6" stroke="#221C18" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M37 41.5 L51.7 46.6" stroke="#221C18" strokeWidth="1.5" strokeLinecap="round" />
      {
  /* Dotted texture pips */
}
      <circle cx="48" cy="36" r="1.2" fill="#8B4726" />
      <circle cx="64" cy="36" r="1.2" fill="#8B4726" />
      <circle cx="69" cy="52" r="1.2" fill="#8B4726" />
      <circle cx="43" cy="52" r="1.2" fill="#8B4726" />
      <circle cx="56" cy="62" r="1.2" fill="#8B4726" />
    </g>
  </svg>;
const ShankhStickArt = () => <svg viewBox="0 0 112 96" className="w-full h-full overflow-visible" fill="none" aria-hidden="true">
    {
  /* Expanding sacred sound wave ripples */
}
    <path d="M75 34 C83 41, 83 55, 75 62" stroke="#C3A362" strokeWidth="1.4" strokeLinecap="round" className="stick-ripple" />
    <path d="M82 26 C94 37, 94 59, 82 70" stroke="#8B4726" strokeWidth="1.2" strokeLinecap="round" className="stick-ripple stick-ripple-delay" />
    <path d="M89 18 C104 33, 104 63, 89 78" stroke="#C3A362" strokeWidth="1" strokeLinecap="round" className="stick-ripple stick-ripple-delay-2" />
    {
  /* Line-art natural Shankh */
}
    <g className="stick-float">
      <path
  d="M20 49 C22 40, 32 29, 49 27 C61 25.5, 69 32, 71 42 C72.5 51, 66 64, 52 68 C40 71, 26 62, 20 49 Z"
  fill="#FDFBF5"
  stroke="#221C18"
  strokeWidth="1.7"
  strokeLinejoin="round"
/>
      {
  /* Natural spiral whorls */
}
      <path d="M36 33 C42 40, 42 56, 36 63" stroke="#8B4726" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M48 28 C55 38, 55 55, 48 67" stroke="#8B4726" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M27 39 C31 44, 31 53, 27 58" stroke="#C3A362" strokeWidth="1.3" strokeLinecap="round" />
      {
  /* Inner aperture */
}
      <path d="M60 36 C66 42, 65 55, 57 60" stroke="#221C18" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M16 49 H23" stroke="#221C18" strokeWidth="1.6" strokeLinecap="round" />
    </g>
    {
  /* Subtle baseline wave */
}
    <path d="M24 80 C38 75, 52 85, 68 80" stroke="#C3A362" strokeWidth="1.2" strokeLinecap="round" />
  </svg>;
const BraceletStickArt = () => <svg viewBox="0 0 112 96" className="w-full h-full overflow-visible" fill="none" aria-hidden="true">
    {
  /* Subtle twinkling stars */
}
    <path d="M56 10 L57.8 13.6 L61.4 15.4 L57.8 17.2 L56 20.8 L54.2 17.2 L50.6 15.4 L54.2 13.6 Z" fill="#C3A362" className="stick-twinkle" />
    <path d="M26 24 L27.3 26.6 L29.9 27.9 L27.3 29.2 L26 31.8 L24.7 29.2 L22.1 27.9 L24.7 26.6 Z" fill="#8B4726" className="stick-twinkle stick-twinkle-delay" />
    <path d="M88 68 L89.3 70.6 L91.9 71.9 L89.3 73.2 L88 75.8 L86.7 73.2 L84.1 71.9 L86.7 70.6 Z" fill="#C3A362" className="stick-twinkle" />
    {
  /* Outer slow orbital hairline */
}
    <ellipse cx="56" cy="51" rx="34" ry="24" stroke="#C3A362" strokeWidth="1" strokeDasharray="3 4" className="stick-orbit" />
    {
  /* Gemstone bracelet bead loop */
}
    <g className="stick-float">
      {[
  [56, 30],
  [67, 32],
  [76, 38],
  [81, 47],
  [79, 57],
  [72, 65],
  [61, 69],
  [50, 69],
  [39, 65],
  [32, 57],
  [30, 47],
  [35, 38],
  [44, 32]
].map(([cx, cy], idx) => <circle
  key={idx}
  cx={cx}
  cy={cy}
  r={idx === 0 ? 5.6 : 4.5}
  fill={idx === 0 ? "#8B4726" : idx % 3 === 0 ? "#C3A362" : idx % 2 === 0 ? "#EED9A8" : "#FDFBF5"}
  stroke="#221C18"
  strokeWidth="1.4"
/>)}
      <circle cx="56" cy="30" r="1.8" fill="#FDFBF5" />
    </g>
  </svg>;
const ShivlingStickArt = () => <svg viewBox="0 0 112 96" className="w-full h-full overflow-visible" fill="none" aria-hidden="true">
    {
  /* Quiet sacred arch + aura */
}
    <path d="M26 76 V47 C26 28, 39 16, 56 16 C73 16, 86 28, 86 47 V76" stroke="#C3A362" strokeWidth="1.1" strokeDasharray="3 4" />
    <circle cx="56" cy="41" r="17" stroke="#C3A362" strokeWidth="1" className="stick-ripple" />
    {
  /* Gentle twinkling star at arch apex */
}
    <path d="M56 11 L57.5 14 L60.5 15.5 L57.5 17 L56 20 L54.5 17 L51.5 15.5 L54.5 14 Z" fill="#C3A362" className="stick-twinkle" />
    {
  /* Lingam column with Tripundra lines */
}
    <g className="stick-float">
      <path d="M44 63 V39 C44 31, 49.4 26, 56 26 C62.6 26, 68 31, 68 39 V63 Z" fill="#FDFBF5" stroke="#221C18" strokeWidth="1.7" />
      <path d="M49 38 H63" stroke="#8B4726" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M48 42 H64" stroke="#8B4726" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M49 46 H63" stroke="#8B4726" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="56" cy="42" r="2.1" fill="#C3A362" />
    </g>
    {
  /* Yoni base & spout */
}
    <path d="M23 63 H89 C92 63, 94 66, 91 68 H26 C22 68, 20 63, 23 63 Z" fill="#EED9A8" stroke="#221C18" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M35 68 H77 L73 79 H39 L35 68 Z" fill="#F5EFE4" stroke="#221C18" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M18 79 H94" stroke="#C3A362" strokeWidth="1.4" strokeLinecap="round" />
  </svg>;
const ShaligramStickArt = () => <svg viewBox="0 0 112 96" className="w-full h-full overflow-visible" fill="none" aria-hidden="true">
    {
  /* Radiant golden halo behind sacred stone */
}
    <circle cx="56" cy="47" r="29" stroke="#C3A362" strokeWidth="1" className="stick-ripple" />
    <g className="stick-orbit">
      <circle cx="56" cy="14" r="1.9" fill="#C3A362" />
      <circle cx="88" cy="47" r="1.7" fill="#8B4726" />
      <circle cx="24" cy="47" r="1.7" fill="#C3A362" />
    </g>
    {
  /* Organic Shaligram river stone with chakra spiral */
}
    <g className="stick-float">
      <path
  d="M32 52 C29 36, 40 24, 57 25 C73 26, 83 37, 81 52 C79 65, 68 72, 54 71 C41 70, 34 62, 32 52 Z"
  fill="#2C251F"
  stroke="#221C18"
  strokeWidth="1.7"
/>
      {
  /* Golden Sudarshana spiral inside stone */
}
      <path
  d="M56 48 m-2 0 a2 2 0 1 0 4 0 a5.5 5.5 0 1 0 -11 0 a9.5 9.5 0 1 0 19 0 a13.5 13.5 0 1 0 -27 0"
  stroke="#EED9A8"
  strokeWidth="1.45"
  strokeLinecap="round"
  fill="none"
/>
    </g>
    {
  /* Resting lotus pedestal */
}
    <path d="M27 77 C38 71, 74 71, 85 77" stroke="#8B4726" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M35 81 H77" stroke="#C3A362" strokeWidth="1.4" strokeLinecap="round" />
  </svg>;
const PURPOSE_ITEMS = [
  {
    id: "puja",
    title: "Daily Puja & Havan",
    subtitle: "Loban hawan kunds, temple dhoop sticks & ritual care",
    category: "Pooja Essentials",
    art: <HawanStickArt />
  },
  {
    id: "peace",
    title: "Japa & Meditation",
    subtitle: "108-bead Tulsi, Chandan, Karungali & Haldi malas",
    category: "Tulsi & Wood Malas",
    art: <MalaStickArt />
  },
  {
    id: "aroma",
    title: "Sacred Fragrances",
    subtitle: "Lotus, Rose, Kesar, Chandan & Oud devotional sprays",
    category: "Sacred Devotional Mist",
    art: <MistStickArt />
  },
  {
    id: "focus",
    title: "Focus & Devotion",
    subtitle: "3 to 7 Mukhi Rudraksh beads & daily-wear bracelets",
    category: "Rudraksh",
    art: <RudrakshStickArt />
  },
  {
    id: "balance",
    title: "Everyday Wristwear",
    subtitle: "Pyrite, Tiger Eye, Lapis, Karungali & Tulsi bracelets",
    category: "Bracelets",
    art: <BraceletStickArt />
  },
  {
    id: "altar",
    title: "Shiva Altar Worship",
    subtitle: "Narmadeshwar, Parad, Brass, Copper & Quartz Shivlings",
    category: "Shivling",
    art: <ShivlingStickArt />
  },
  {
    id: "harmony",
    title: "Traditional Offerings",
    subtitle: "Moti & Padam Shankh, stands, Kowries & Gomti Chakra",
    category: "Shankh & Sea Shells",
    art: <ShankhStickArt />
  },
  {
    id: "heritage",
    title: "Vishnu Worship & Grace",
    subtitle: "Laddu Gopal, Sudarshan & Laxmi-Narayan Shaligram ji",
    category: "Shaligram",
    art: <ShaligramStickArt />
  }
];
const CategoryStickArtIcon = ({
  category,
  className = "w-6 h-6"
}) => {
  const c = category.toLowerCase();
  if (c.includes("pooja") || c.includes("puja")) {
    return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 4c2 2.6 3.2 4.5 2.4 7a2.6 2.6 0 0 1-4.8 0C8.8 8.5 10 6.6 12 4Z" />
        <path d="M4 14h16l-2 4H6l-2-4Z" />
        <path d="M7 18h10l-1 2.5H8L7 18Z" />
      </svg>;
  }
  if (c.includes("mist") || c.includes("spray") || c.includes("fragrance")) {
    return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="8" y="3" width="6" height="3.5" rx="0.8" />
        <path d="M6.5 10a2.5 2.5 0 0 1 2.5-2.5h4a2.5 2.5 0 0 1 2.5 2.5v8.5A2.5 2.5 0 0 1 13 21H9a2.5 2.5 0 0 1-2.5-2.5V10Z" />
        <path d="M16.5 5h.01M19.5 4h.01M19 7.5h.01" strokeWidth="2.2" />
      </svg>;
  }
  if (c.includes("rudraksh")) {
    return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="8" />
        <circle cx="12" cy="12" r="2" />
        <path d="M12 4v6M19.6 9.5l-5.7 1.8M16.7 18.5l-3.5-4.9M7.3 18.5l3.5-4.9M4.4 9.5l5.7 1.8" />
      </svg>;
  }
  if (c.includes("shankh") || c.includes("shell")) {
    return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 12.5C5 8.5 8.5 5 13.5 5c3.5 0 6 2.2 6.2 5.5.2 4-2.5 7.5-7 8.3-3.5.6-7-1.8-8.7-6.3Z" />
        <path d="M9 7.2c1.8 2.4 1.8 7 0 9.6M13.5 5.4c2 3 2 8.2 0 12.5" />
      </svg>;
  }
  if (c.includes("bracelet")) {
    return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        {[
      [12, 5],
      [16.9, 7],
      [19, 12],
      [16.9, 17],
      [12, 19],
      [7.1, 17],
      [5, 12],
      [7.1, 7]
    ].map(([cx, cy], idx) => <circle key={idx} cx={cx} cy={cy} r="2.1" />)}
      </svg>;
  }
  if (c.includes("tulsi") || c.includes("mala") || c.includes("wood")) {
    return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="9.5" r="5.5" strokeDasharray="2.5 2.5" />
        <circle cx="12" cy="15.5" r="1.8" />
        <path d="M12 17.3V21M12 18.5l-2 2.5M12 18.5l2 2.5" />
      </svg>;
  }
  if (c.includes("shivling")) {
    return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M8.5 15V8.5a3.5 3.5 0 0 1 7 0V15" />
        <path d="M10.2 9.5h3.6M10.2 12h3.6" />
        <path d="M4 15h16.5c.8 0 .8 2 0 2H4.5a1 1 0 0 1-.5-2Z" />
        <path d="M7.5 17h9l-1 3.2h-7L7.5 17Z" />
      </svg>;
  }
  return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <ellipse cx="12" cy="12" rx="8.5" ry="7" />
      <path d="M12 12m-1 0a1 1 0 1 0 2 0a2.8 2.8 0 1 0-5.6 0a4.6 4.6 0 1 0 9.2 0" />
    </svg>;
};
const ShopByPurposeStickArt = ({
  products,
  onSelectCategory,
  onViewAll
}) => {
  const categoryCounts = React.useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    for (const p of products) {
      map.set(p.category, (map.get(p.category) || 0) + 1);
    }
    return map;
  }, [products]);
  const itemsWithCounts = PURPOSE_ITEMS.filter((item) => (categoryCounts.get(item.category) || 0) > 0);
  const displayItems = itemsWithCounts.length >= 4 ? itemsWithCounts : PURPOSE_ITEMS;
  return <section
    aria-labelledby="shop-by-purpose-heading"
    className="relative w-full bg-[radial-gradient(ellipse_at_top,#FFFDF8_0%,#FBF5EA_62%,#F6ECDC_100%)] border-b border-[#EAE2D6] py-12 sm:py-16 overflow-hidden"
  >
      {
    /* Ornate gold corner mandalas & sparkles matching Shop by Rashi on mobile and desktop */
  }
      <CornerMandala className="absolute -top-20 -left-20 sm:-top-24 sm:-left-24 w-[210px] h-[210px] sm:w-[300px] sm:h-[300px] lg:w-[360px] lg:h-[360px]" />
      <CornerMandala className="absolute -top-20 -right-20 sm:-top-24 sm:-right-24 w-[210px] h-[210px] sm:w-[300px] sm:h-[300px] lg:w-[360px] lg:h-[360px] -scale-x-100" />
      <CornerMandala className="hidden sm:block absolute -bottom-28 -left-24 lg:-bottom-32 lg:-left-28 w-[260px] h-[260px] lg:w-[340px] lg:h-[340px] -scale-y-100 opacity-75" />
      <CornerMandala className="hidden sm:block absolute -bottom-28 -right-24 lg:-bottom-32 lg:-right-28 w-[260px] h-[260px] lg:w-[340px] lg:h-[340px] -scale-x-100 -scale-y-100 opacity-75" />
      <StarSparkle size={18} className="absolute top-10 left-[8%] sm:left-[15%] opacity-75" />
      <StarSparkle size={22} className="absolute top-16 right-[7%] sm:right-[14%] opacity-80" />
      <StarSparkle size={16} className="hidden sm:block absolute bottom-10 left-[12%] opacity-65" />
      <StarSparkle size={20} className="hidden sm:block absolute bottom-12 right-[12%] opacity-70" />

      <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-9">
        <div className="text-center max-w-2xl mx-auto flex flex-col items-center gap-2">
          <span className="font-label text-[11px] uppercase tracking-[0.16em] text-[#8B4726] font-semibold">
            Shop by Purpose
          </span>
          <h2
    id="shop-by-purpose-heading"
    className="font-headline text-[30px] sm:text-[40px] leading-[1.12] font-normal text-[#221C18]"
  >
            Sacred Essentials for <em className="italic text-[#8B4726]">Every Intention</em>
          </h2>
          {
    /* Botanical hairline divider */
  }
          <div className="flex items-center justify-center gap-3 my-1" aria-hidden="true">
            <span className="w-16 h-px bg-gradient-to-r from-transparent to-[#C3A362]" />
            <span className="text-[#C3A362] text-[12px]">✦</span>
            <span className="w-16 h-px bg-gradient-to-l from-transparent to-[#C3A362]" />
          </div>
          <p className="font-body text-[13.5px] sm:text-[14.5px] text-[#5E554D] leading-relaxed">
            Explore our real collections by daily puja, japa, sacred fragrances, wristwear, or home altar worship.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-5">
          {displayItems.map((item) => {
    const count = categoryCounts.get(item.category) || 0;
    return <button
      key={item.id}
      type="button"
      onClick={() => onSelectCategory(item.category)}
      className="group relative h-full bg-white/95 hover:bg-white border border-[#E6DAC7] hover:border-[#8B4726] rounded-[16px] p-4 sm:p-5 flex flex-col items-center justify-between text-center gap-3 transition-all duration-200 hover:-translate-y-1 shadow-[0_2px_12px_-6px_rgba(34,28,24,0.06)] hover:shadow-[0_14px_28px_-14px_rgba(139,71,38,0.18)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#8B4726]"
    >
                <div className="w-[88px] h-[76px] sm:w-[108px] sm:h-[92px] flex items-center justify-center rounded-[12px] bg-[#FDFBF5] border border-[#F0E7D8] p-1.5 transition-transform duration-300 group-hover:scale-[1.06] shrink-0">
                  {item.art}
                </div>
                <div className="flex flex-col items-center justify-between gap-2 min-w-0 w-full flex-1">
                  <div className="flex flex-col items-center gap-1.5 min-w-0 w-full">
                    <h3 className="font-headline text-[15.5px] sm:text-[17.5px] leading-snug font-medium text-[#221C18] group-hover:text-[#8B4726] transition-colors">
                      {item.title}
                    </h3>
                    <p className="font-body text-[11.5px] sm:text-[12px] text-[#625B54] leading-snug">
                      {item.subtitle}
                    </p>
                  </div>
                  <div className="flex items-center justify-center gap-1.5 text-[11px] font-label text-[#8B4726] pt-1 w-full min-w-0 tabular-nums">
                    <span className="truncate">{item.category}</span>
                    {count > 0 && <>
                        <span aria-hidden="true">·</span>
                        <span className="whitespace-nowrap font-semibold">{count} items</span>
                      </>}
                  </div>
                </div>
              </button>;
  })}
        </div>

        <div className="flex justify-center pt-1">
          <button
    type="button"
    onClick={onViewAll}
    className="group inline-flex items-center gap-3 rounded-full bg-[#1C2A39] hover:bg-[#8B4726] border border-[#C3A362]/80 pl-6 pr-2 py-2 text-white font-label text-[12px] font-semibold tracking-[0.04em] transition-colors cursor-pointer"
  >
            <span>Browse All Collections</span>
            <span className="w-8 h-8 rounded-full bg-[#C3A362] text-[#1E160E] flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5">
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </button>
        </div>
      </div>
    </section>;
};
export {
  CategoryStickArtIcon,
  ShopByPurposeStickArt
};
