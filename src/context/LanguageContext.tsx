import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export interface SupportedLanguage {
  code: string;
  label: string;
  native: string;
  region: 'India' | 'Global';
}

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
  { code: 'en', label: 'English', native: 'English', region: 'Global' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी', region: 'India' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்', region: 'India' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు', region: 'India' },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ', region: 'India' },
  { code: 'ml', label: 'Malayalam', native: 'മലയാളം', region: 'India' },
  { code: 'bn', label: 'Bengali', native: 'বাংলা', region: 'India' },
  { code: 'mr', label: 'Marathi', native: 'मराठी', region: 'India' },
  { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી', region: 'India' },
  { code: 'pa', label: 'Punjabi', native: 'ਪੰਜਾਬੀ', region: 'India' },
  { code: 'or', label: 'Odia', native: 'ଓଡ଼ିଆ', region: 'India' },
  { code: 'as', label: 'Assamese', native: 'অসমীয়া', region: 'India' },
  { code: 'ur', label: 'Urdu', native: 'اردو', region: 'India' },
  { code: 'sa', label: 'Sanskrit', native: 'संस्कृतम्', region: 'India' },
  { code: 'ne', label: 'Nepali', native: 'नेपाली', region: 'India' },
  { code: 'mai', label: 'Maithili', native: 'मैथिली', region: 'India' },
  { code: 'sd', label: 'Sindhi', native: 'سنڌي', region: 'India' },
  { code: 'si', label: 'Sinhala', native: 'සිංහල', region: 'Global' },
  { code: 'fr', label: 'French', native: 'Français', region: 'Global' },
  { code: 'es', label: 'Spanish', native: 'Español', region: 'Global' },
  { code: 'de', label: 'German', native: 'Deutsch', region: 'Global' },
  { code: 'it', label: 'Italian', native: 'Italiano', region: 'Global' },
  { code: 'pt', label: 'Portuguese', native: 'Português', region: 'Global' },
  { code: 'ru', label: 'Russian', native: 'Русский', region: 'Global' },
  { code: 'ar', label: 'Arabic', native: 'العربية', region: 'Global' },
  { code: 'fa', label: 'Persian', native: 'فارسی', region: 'Global' },
  { code: 'ja', label: 'Japanese', native: '日本語', region: 'Global' },
  { code: 'ko', label: 'Korean', native: '한국어', region: 'Global' },
  { code: 'zh-CN', label: 'Chinese (Simplified)', native: '中文 (简体)', region: 'Global' },
  { code: 'zh-TW', label: 'Chinese (Traditional)', native: '中文 (繁體)', region: 'Global' },
  { code: 'th', label: 'Thai', native: 'ไทย', region: 'Global' },
  { code: 'id', label: 'Indonesian', native: 'Bahasa Indonesia', region: 'Global' },
  { code: 'ms', label: 'Malay', native: 'Bahasa Melayu', region: 'Global' },
  { code: 'vi', label: 'Vietnamese', native: 'Tiếng Việt', region: 'Global' },
  { code: 'nl', label: 'Dutch', native: 'Nederlands', region: 'Global' },
];

type TranslationKey =
  | 'heroEyebrow'
  | 'heroTitle'
  | 'heroDesc'
  | 'shopAll'
  | 'freeKundali'
  | 'freeBenefitsLink'
  | 'navHome'
  | 'navShop'
  | 'navKundali'
  | 'navAstrology'
  | 'navNumerology'
  | 'navVastu'
  | 'navJournal'
  | 'navAbout'
  | 'navContact'
  | 'navAccount'
  | 'catHeading'
  | 'viewAllProducts'
  | 'bestSellers'
  | 'browseAll'
  | 'newArrivals'
  | 'exploreAll'
  | 'journalHeading'
  | 'readAllArticles'
  | 'readArticle'
  | 'productOnDemand'
  | 'bookConsultation';

const DICTIONARY: Record<string, Partial<Record<TranslationKey, string>>> = {
  en: {
    heroEyebrow: 'Lahiri Ayanamsa · Pure Nepal-Sourced Rudraksha',
    heroTitle: 'Pure Nepal-Sourced Rudraksha & Spiritual Gear',
    heroDesc:
      'Authentic Rudraksha beads sourced directly from Nepal, natural gemstones, and traditional pooja gear — transparent pricing, GST billing, and insured pan-India delivery.',
    shopAll: 'Shop All Products',
    freeKundali: 'Free Kundali Maker',
    freeBenefitsLink: 'View Free Store Benefits',
    navHome: 'Home',
    navShop: 'Shop',
    navKundali: 'Free Kundali',
    navAstrology: 'Astrology',
    navNumerology: 'Numerology',
    navVastu: 'Vastu',
    navJournal: 'Journal',
    navAbout: 'About',
    navContact: 'Contact',
    navAccount: 'My Account',
    catHeading: 'Shop by Category',
    viewAllProducts: 'View All Products',
    bestSellers: 'Best Sellers',
    browseAll: 'Browse All',
    newArrivals: 'New Arrivals',
    exploreAll: 'Explore All',
    journalHeading: 'From the Vedic Journal',
    readAllArticles: 'Read All Articles',
    readArticle: 'Read Article',
    productOnDemand: 'Product on Demand',
    bookConsultation: 'Book Consultation',
  },
  hi: {
    heroEyebrow: 'लाहिड़ी अयनांश · नेपाल से मंगाए गए शुद्ध रुद्राक्ष',
    heroTitle: 'नेपाल से मंगाए गए असली रुद्राक्ष एवं वैदिक गियर',
    heroDesc:
      'सीधे नेपाल से मंगाए गए असली रुद्राक्ष, प्राकृतिक रत्न और पूजा सामग्री — पारदर्शी मूल्य, GST बिल और पूरे भारत में सुरक्षित डिलीवरी।',
    shopAll: 'शॉप ऑल प्रोडक्ट्स',
    freeKundali: 'निःशुल्क कुंडली मेकर',
    freeBenefitsLink: 'विशेष निःशुल्क लाभ देखें',
    navHome: 'होम',
    navShop: 'शॉप',
    navKundali: 'कुंडली',
    navAstrology: 'ज्योतिष',
    navNumerology: 'अंक ज्योतिष',
    navVastu: 'वास्तु',
    navJournal: 'ब्लॉग',
    navAbout: 'हमारे बारे में',
    navContact: 'संपर्क',
    navAccount: 'मेरा खाता',
    catHeading: 'श्रेणी के अनुसार चुनें',
    viewAllProducts: 'सभी प्रोडक्ट्स देखें',
    bestSellers: 'बेस्ट सेलर्स',
    browseAll: 'पूरा कैटलॉग देखें',
    newArrivals: 'नए प्रोडक्ट्स',
    exploreAll: 'और देखें',
    journalHeading: 'वैदिक ब्लॉग एवं मार्गदर्शन',
    readAllArticles: 'सभी लेख पढ़ें',
    readArticle: 'लेख पढ़ें',
    productOnDemand: 'Product on Demand',
    bookConsultation: 'परामर्श बुक करें',
  },
  ta: {
    heroEyebrow: 'லஹிரி அயனாம்சம் · நேபாளத்திலிருந்து நேரடி ருத்ராட்சம்',
    heroTitle: 'நேபாள அசல் ருத்ராட்சம் மற்றும் ஆன்மீக பொருட்கள்',
    heroDesc:
      'நேபாளத்திலிருந்து நேரடியாக கொண்டு வரப்பட்ட அசல் ருத்ராட்சம், இயற்கை ரத்தினங்கள் மற்றும் பூஜை பொருட்கள் — தெளிவான விலை, GST பில் மற்றும் பாதுகாப்பான டெலிவரி.',
    shopAll: 'அனைத்து பொருட்களும்',
    freeKundali: 'இலவச ஜாதகம்',
    freeBenefitsLink: 'இலவச சலுகைகளைக் காண்க',
    navHome: 'முகப்பு',
    navShop: 'கடை',
    navKundali: 'ஜாதகம்',
    navAstrology: 'ஜோதிடம்',
    navNumerology: 'எண் கணிதம்',
    navVastu: 'வாஸ்து',
    navJournal: 'கட்டுரைகள்',
    navAbout: 'எங்களைப் பற்றி',
    navContact: 'தொடர்புக்கு',
    navAccount: 'என் கணக்கு',
    catHeading: 'வகையின் அடிப்படையில் தேர்வு செய்க',
    viewAllProducts: 'அனைத்து பொருட்களையும் காண்க',
    bestSellers: 'அதிகம் விற்பனையானவை',
    browseAll: 'அனைத்தும் காண்க',
    newArrivals: 'புதிய வரவுகள்',
    exploreAll: 'மேலும் காண்க',
    journalHeading: 'வேத அறிவுக் கட்டுரைகள்',
    readAllArticles: 'அனைத்து கட்டுரைகளும்',
    readArticle: 'கட்டுரை படிக்க',
    productOnDemand: 'தேவைக்கேற்ப பொருள்',
    bookConsultation: 'ஆலோசனை முன்பதிவு',
  },
};

const STORAGE_KEY = 'als_site_language';

declare global {
  interface Window {
    google?: {
      translate?: {
        TranslateElement: new (
          options: { pageLanguage: string; includedLanguages: string; autoDisplay: boolean },
          elementId: string
        ) => unknown;
      };
    };
    googleTranslateElementInit?: () => void;
  }
}

function setGoogleTranslateCookie(langCode: string) {
  if (typeof document === 'undefined') return;
  const host = window.location.hostname;
  if (langCode === 'en') {
    document.cookie = 'googtrans=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    document.cookie = `googtrans=; path=/; domain=${host}; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
    document.cookie = `googtrans=; path=/; domain=.${host}; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
  } else {
    const val = `/en/${langCode}`;
    document.cookie = `googtrans=${val}; path=/`;
    if (host.includes('.')) {
      document.cookie = `googtrans=${val}; path=/; domain=${host}`;
    }
  }
}

function triggerGoogleTranslateSelect(langCode: string): boolean {
  if (typeof document === 'undefined') return false;
  const select = document.querySelector<HTMLSelectElement>('select.goog-te-combo');
  if (!select) return false;
  select.value = langCode === 'en' ? '' : langCode;
  select.dispatchEvent(new Event('change'));
  return true;
}

function ensureGoogleTranslateLoaded(onReady?: () => void) {
  if (typeof document === 'undefined') return;
  if (!document.getElementById('google_translate_element')) {
    const mount = document.createElement('div');
    mount.id = 'google_translate_element';
    mount.className = 'sr-only';
    mount.setAttribute('aria-hidden', 'true');
    document.body.appendChild(mount);
  }

  if (window.google?.translate?.TranslateElement) {
    onReady?.();
    return;
  }

  window.googleTranslateElementInit = () => {
    try {
      new window.google!.translate!.TranslateElement(
        {
          pageLanguage: 'en',
          includedLanguages: SUPPORTED_LANGUAGES.map((l) => l.code).join(','),
          autoDisplay: false,
        },
        'google_translate_element'
      );
      window.setTimeout(() => onReady?.(), 250);
    } catch {
      // silent fallback to dictionary
    }
  };

  if (!document.getElementById('google-translate-script')) {
    const script = document.createElement('script');
    script.id = 'google-translate-script';
    script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    script.async = true;
    document.body.appendChild(script);
  }
}

interface LanguageContextValue {
  language: string;
  currentLanguage: SupportedLanguage;
  setLanguage: (code: string) => void;
  t: (key: TranslationKey) => string;
  languages: SupportedLanguage[];
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<string>(() => {
    if (typeof window === 'undefined') return 'en';
    const saved = window.localStorage.getItem(STORAGE_KEY) || 'en';
    return SUPPORTED_LANGUAGES.some((l) => l.code === saved) ? saved : 'en';
  });

  const applyLanguage = useCallback((code: string) => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = code;
      document.documentElement.dir = code === 'ar' || code === 'ur' || code === 'fa' || code === 'sd' ? 'rtl' : 'ltr';
    }
    setGoogleTranslateCookie(code);

    if (code === 'en') {
      const resetOk = triggerGoogleTranslateSelect('en');
      if (!resetOk && typeof window !== 'undefined' && document.body.classList.contains('translated-ltr')) {
        window.location.reload();
      }
      return;
    }

    ensureGoogleTranslateLoaded(() => {
      if (!triggerGoogleTranslateSelect(code)) {
        window.setTimeout(() => triggerGoogleTranslateSelect(code), 600);
      }
    });
  }, []);

  useEffect(() => {
    if (language !== 'en') {
      applyLanguage(language);
    } else if (typeof document !== 'undefined') {
      document.documentElement.lang = 'en';
      document.documentElement.dir = 'ltr';
    }
  }, [language, applyLanguage]);

  const setLanguage = useCallback(
    (code: string) => {
      const valid = SUPPORTED_LANGUAGES.some((l) => l.code === code) ? code : 'en';
      setLanguageState(valid);
      try {
        window.localStorage.setItem(STORAGE_KEY, valid);
      } catch {
        // ignore storage errors
      }
      applyLanguage(valid);
    },
    [applyLanguage]
  );

  const t = useCallback(
    (key: TranslationKey): string => {
      return DICTIONARY[language]?.[key] ?? DICTIONARY.en[key] ?? key;
    },
    [language]
  );

  const currentLanguage =
    SUPPORTED_LANGUAGES.find((l) => l.code === language) ?? SUPPORTED_LANGUAGES[0];

  return (
    <LanguageContext.Provider
      value={{ language, currentLanguage, setLanguage, t, languages: SUPPORTED_LANGUAGES }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
