import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

interface LanguageSwitcherProps {
  compact?: boolean;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ compact = false }) => {
  const { language, currentLanguage, setLanguage, languages } = useLanguage();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const filtered = query.trim()
    ? languages.filter(
        (l) =>
          l.label.toLowerCase().includes(query.toLowerCase()) ||
          l.native.toLowerCase().includes(query.toLowerCase()) ||
          l.code.toLowerCase().includes(query.toLowerCase())
      )
    : languages;

  const indian = filtered.filter((l) => l.region === 'India');
  const global = filtered.filter((l) => l.region === 'Global');

  const compactCode = currentLanguage.code.split('-')[0].slice(0, 2).toUpperCase();

  return (
    <div className="sm:relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Select website language"
        className={`inline-flex items-center rounded-full font-label font-semibold transition-colors cursor-pointer notranslate shrink-0 ${
          compact
            ? 'h-7 px-1.5 bg-[#F3F1EC] hover:bg-[#E9E6DE] text-[#172126] text-[10px] sm:text-[11px] gap-0.5'
            : 'min-h-[40px] px-3 border border-light-outline-variant bg-white hover:border-light-primary text-light-on-surface gap-1.5 text-xs'
        }`}
      >
        <span
          className={`material-symbols-outlined ${compact ? 'text-[14px] text-[#006874]' : 'text-[17px] text-light-primary'}`}
          aria-hidden="true"
        >
          translate
        </span>
        {compact ? (
          <span>{compactCode}</span>
        ) : (
          <span className="max-w-[78px] truncate">{currentLanguage.native}</span>
        )}
        <span
          className={`material-symbols-outlined ${compact ? 'text-[12px] text-[#5E6A70] hidden sm:inline-block' : 'text-[15px] opacity-70'}`}
          aria-hidden="true"
        >
          expand_more
        </span>
      </button>

      {open && (
        <div
          className="absolute inset-x-3 top-full mt-1.5 sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-1.5 sm:w-72 rounded-xl bg-white p-3 z-50 border border-slate-200 shadow-lg notranslate"
          role="dialog"
          aria-label="Language selector"
        >
          <div className="mb-2">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search 35 languages (Hindi, Tamil...)"
              className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-[#265D66]"
            />
          </div>

          <div className="max-h-72 overflow-y-auto flex flex-col gap-2 pr-1">
            {indian.length > 0 && (
              <div>
                <p className="font-label text-[10px] uppercase tracking-wider text-[#265D66] font-semibold px-2 pb-1">
                  Indian Languages
                </p>
                <div className="grid grid-cols-2 gap-1">
                  {indian.map((lang) => {
                    const active = lang.code === language;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => {
                          setLanguage(lang.code);
                          setOpen(false);
                          setQuery('');
                        }}
                        className={`text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-between gap-1 ${
                          active
                            ? 'bg-slate-100 text-[#265D66] font-semibold'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="min-w-0 flex flex-col">
                          <span className="truncate">{lang.native}</span>
                          <span className={`text-[10px] truncate ${active ? 'text-[#265D66]/80' : 'text-slate-500'}`}>
                            {lang.label}
                          </span>
                        </div>
                        {active && (
                          <span className="material-symbols-outlined text-[14px] shrink-0" aria-hidden="true">
                            check
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {global.length > 0 && (
              <div>
                <p className="font-label text-[10px] uppercase tracking-wider text-[#265D66] font-semibold px-2 pb-1">
                  Global Languages
                </p>
                <div className="grid grid-cols-2 gap-1">
                  {global.map((lang) => {
                    const active = lang.code === language;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => {
                          setLanguage(lang.code);
                          setOpen(false);
                          setQuery('');
                        }}
                        className={`text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-between gap-1 ${
                          active
                            ? 'bg-slate-100 text-[#265D66] font-semibold'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="min-w-0 flex flex-col">
                          <span className="truncate">{lang.native}</span>
                          <span className={`text-[10px] truncate ${active ? 'text-[#265D66]/80' : 'text-slate-500'}`}>
                            {lang.label}
                          </span>
                        </div>
                        {active && (
                          <span className="material-symbols-outlined text-[14px] shrink-0" aria-hidden="true">
                            check
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {filtered.length === 0 && (
              <p className="text-center text-xs text-slate-500 py-4">No matching language</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
