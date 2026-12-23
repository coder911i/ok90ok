import React, { useEffect, useMemo, useRef, useState } from 'react';

interface AstroDatePickerProps {
  label?: string;
  value: string; // YYYY-MM-DD
  onChange: (nextIsoDate: string) => void;
  minYear?: number;
  maxYear?: number;
  required?: boolean;
  helperText?: string;
}

const MONTHS_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const VEDIC_VARAS = [
  'Ravivaar · Surya',
  'Somavaar · Chandra',
  'Mangalvaar · Mangal',
  'Budhavaar · Budha',
  'Guruvaar · Brihaspati',
  'Shukravaar · Shukra',
  'Shanivaar · Shani',
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function parseIso(iso: string): { year: number; month: number; day: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]); // 1..12
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

function toIso(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, '0')}-${pad2(month)}-${pad2(day)}`;
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export const AstroDatePicker: React.FC<AstroDatePickerProps> = ({
  label = 'Date of Birth',
  value,
  onChange,
  minYear = 1920,
  maxYear = new Date().getFullYear(),
  required = false,
  helperText,
}) => {
  const parsed = useMemo(() => parseIso(value), [value]);
  const fallbackYear = parsed?.year ?? 1996;
  const fallbackMonth = parsed?.month ?? 8;

  const [open, setOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'days' | 'months' | 'years'>('days');
  const [viewYear, setViewYear] = useState(fallbackYear);
  const [viewMonth, setViewMonth] = useState(fallbackMonth);

  // Quick manual DD / MM / YYYY inputs inside popover
  const [manualDay, setManualDay] = useState(parsed ? pad2(parsed.day) : '');
  const [manualMonth, setManualMonth] = useState(parsed ? pad2(parsed.month) : '');
  const [manualYear, setManualYear] = useState(parsed ? String(parsed.year) : '');
  const [manualError, setManualError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const activeYearRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (parsed) {
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
      setManualDay(pad2(parsed.day));
      setManualMonth(pad2(parsed.month));
      setManualYear(String(parsed.year));
      setManualError(null);
    }
  }, [parsed]);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setViewMode('days');
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setViewMode('days');
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (open && viewMode === 'years' && activeYearRef.current) {
      activeYearRef.current.scrollIntoView({ block: 'center' });
    }
  }, [open, viewMode]);

  const today = useMemo(() => {
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
    };
  }, []);

  // Build 42-cell calendar matrix (Sunday..Saturday)
  const calendarCells = useMemo(() => {
    const firstDow = new Date(Date.UTC(viewYear, viewMonth - 1, 1)).getUTCDay();
    const totalDays = daysInMonth(viewYear, viewMonth);
    const prevMonth = viewMonth === 1 ? 12 : viewMonth - 1;
    const prevYear = viewMonth === 1 ? viewYear - 1 : viewYear;
    const prevDays = daysInMonth(prevYear, prevMonth);

    const cells: {
      year: number;
      month: number;
      day: number;
      inCurrentMonth: boolean;
      iso: string;
    }[] = [];

    for (let i = firstDow - 1; i >= 0; i--) {
      const d = prevDays - i;
      cells.push({
        year: prevYear,
        month: prevMonth,
        day: d,
        inCurrentMonth: false,
        iso: toIso(prevYear, prevMonth, d),
      });
    }

    for (let d = 1; d <= totalDays; d++) {
      cells.push({
        year: viewYear,
        month: viewMonth,
        day: d,
        inCurrentMonth: true,
        iso: toIso(viewYear, viewMonth, d),
      });
    }

    const nextMonth = viewMonth === 12 ? 1 : viewMonth + 1;
    const nextYear = viewMonth === 12 ? viewYear + 1 : viewYear;
    let nextDay = 1;
    while (cells.length < 42) {
      cells.push({
        year: nextYear,
        month: nextMonth,
        day: nextDay,
        inCurrentMonth: false,
        iso: toIso(nextYear, nextMonth, nextDay),
      });
      nextDay++;
    }
    return cells;
  }, [viewYear, viewMonth]);

  const yearsList = useMemo(() => {
    const list: number[] = [];
    for (let y = maxYear; y >= minYear; y--) list.push(y);
    return list;
  }, [minYear, maxYear]);

  const decades = useMemo(() => {
    const start = Math.floor(minYear / 10) * 10;
    const end = Math.floor(maxYear / 10) * 10;
    const out: number[] = [];
    for (let d = end; d >= start; d -= 10) out.push(d);
    return out;
  }, [minYear, maxYear]);

  const goPrevMonth = () => {
    if (viewMonth === 1) {
      if (viewYear > minYear) {
        setViewYear((y) => y - 1);
        setViewMonth(12);
      }
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 12) {
      if (viewYear < maxYear) {
        setViewYear((y) => y + 1);
        setViewMonth(1);
      }
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectDate = (year: number, month: number, day: number) => {
    const clampedYear = Math.min(Math.max(year, minYear), maxYear);
    const iso = toIso(clampedYear, month, day);
    onChange(iso);
    setViewYear(clampedYear);
    setViewMonth(month);
    setOpen(false);
    setViewMode('days');
  };

  const applyManualDate = () => {
    const d = Number(manualDay);
    const m = Number(manualMonth);
    const y = Number(manualYear);
    if (!Number.isInteger(y) || y < minYear || y > maxYear) {
      setManualError(`Year must be ${minYear}–${maxYear}`);
      return;
    }
    if (!Number.isInteger(m) || m < 1 || m > 12) {
      setManualError('Month must be 01–12');
      return;
    }
    const maxD = daysInMonth(y, m);
    if (!Number.isInteger(d) || d < 1 || d > maxD) {
      setManualError(`Day must be 01–${pad2(maxD)}`);
      return;
    }
    setManualError(null);
    selectDate(y, m, d);
  };

  const selectedVara = useMemo(() => {
    if (!parsed) return null;
    const dow = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day)).getUTCDay();
    return VEDIC_VARAS[dow];
  }, [parsed]);

  const displayLabel = parsed
    ? `${pad2(parsed.day)} ${MONTHS_SHORT[parsed.month - 1]} ${parsed.year}`
    : 'Select Date';

  const scrollToDecade = (decadeStart: number) => {
    const targetYear = Math.min(decadeStart + 5, maxYear);
    const el = containerRef.current?.querySelector(`[data-astro-year="${targetYear}"]`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="flex flex-col gap-1.5 min-w-0 relative" ref={containerRef}>
      {label && (
        <span className="font-label text-label-sm text-light-on-surface">
          {label}
          {required && <span className="text-[#006874] ml-0.5">*</span>}
        </span>
      )}

      {/* Hidden native input keeps HTML form validation happy */}
      <input type="hidden" value={value} required={required} />

      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          setViewMode('days');
        }}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={`glass-input px-3 py-2 font-body text-body-md flex items-center justify-between gap-2 text-left cursor-pointer tabular-nums ${
          open ? 'border-[#006874] ring-3 ring-[#00C9D8]/20 bg-white' : ''
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <span className="material-symbols-outlined text-[18px] text-[#006874] shrink-0" aria-hidden="true">
            calendar_month
          </span>
          <span className="truncate font-medium text-[#172126]">{displayLabel}</span>
        </span>
        <span className="material-symbols-outlined text-[17px] text-[#5E6A70] shrink-0" aria-hidden="true">
          {open ? 'expand_less' : 'expand_more'}
        </span>
      </button>

      {helperText && <span className="font-body text-xs text-light-on-surface-variant">{helperText}</span>}

      {open && (
        <>
          {/* Mobile backdrop for crisp focus */}
          <div
            className="sm:hidden fixed inset-0 z-40 bg-[#172126]/35"
            onClick={() => {
              setOpen(false);
              setViewMode('days');
            }}
            aria-hidden="true"
          />

          <div
            role="dialog"
            aria-label="Choose Date of Birth"
            className="fixed inset-x-3 top-1/2 -translate-y-1/2 sm:translate-y-0 sm:inset-x-auto sm:absolute sm:top-full sm:mt-2 sm:right-0 z-50 sm:w-[356px] max-w-[96vw] rounded-2xl bg-white border border-[#D9E4EB] shadow-[0_24px_60px_-14px_rgba(12,24,36,0.28)] overflow-hidden"
          >
            {/* Top Vedic Header Strip */}
            <div className="bg-gradient-to-r from-[#172126] via-[#0B3B44] to-[#172126] text-white px-4 py-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-label text-[10px] uppercase tracking-[0.14em] text-[#E8C87A] font-semibold">
                  {selectedVara || 'Janma Tithi · Birth Date'}
                </p>
                <p className="font-headline text-[20px] font-semibold leading-tight text-white tabular-nums truncate">
                  {parsed
                    ? `${pad2(parsed.day)} ${MONTHS_FULL[parsed.month - 1]} ${parsed.year}`
                    : 'Choose Birth Date'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setViewMode('days');
                }}
                aria-label="Close calendar"
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0 transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {/* Month / Year Navigation Controls */}
            <div className="px-3.5 py-2.5 bg-[#FAF9F6] border-b border-[#E5E2DA] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={goPrevMonth}
                aria-label="Previous month"
                disabled={viewMode !== 'days' || (viewYear === minYear && viewMonth === 1)}
                className="w-8 h-8 rounded-lg border border-[#E5E2DA] bg-white hover:border-[#006874] hover:text-[#006874] disabled:opacity-35 flex items-center justify-center cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  chevron_left
                </span>
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setViewMode((m) => (m === 'months' ? 'days' : 'months'))}
                  className={`px-2.5 py-1 rounded-lg font-title text-[13px] font-semibold transition-colors cursor-pointer inline-flex items-center gap-1 ${
                    viewMode === 'months'
                      ? 'bg-[#006874] text-white'
                      : 'bg-white border border-[#E5E2DA] text-[#172126] hover:border-[#006874] hover:text-[#006874]'
                  }`}
                >
                  <span>{MONTHS_FULL[viewMonth - 1]}</span>
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    expand_more
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setViewMode((m) => (m === 'years' ? 'days' : 'years'))}
                  className={`px-2.5 py-1 rounded-lg font-mono text-[13px] font-semibold tabular-nums transition-colors cursor-pointer inline-flex items-center gap-0.5 ${
                    viewMode === 'years'
                      ? 'bg-[#006874] text-white'
                      : 'bg-white border border-[#E5E2DA] text-[#172126] hover:border-[#006874] hover:text-[#006874]'
                  }`}
                >
                  <span>{viewYear}</span>
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    expand_more
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={goNextMonth}
                aria-label="Next month"
                disabled={viewMode !== 'days' || (viewYear === maxYear && viewMonth === 12)}
                className="w-8 h-8 rounded-lg border border-[#E5E2DA] bg-white hover:border-[#006874] hover:text-[#006874] disabled:opacity-35 flex items-center justify-center cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  chevron_right
                </span>
              </button>
            </div>

            {/* Body: Days / Months / Years */}
            <div className="p-3.5 bg-white">
              {viewMode === 'days' && (
                <>
                  <div className="grid grid-cols-7 gap-1 mb-1.5">
                    {WEEKDAYS.map((wd, idx) => (
                      <div
                        key={wd}
                        className={`text-center font-label text-[11px] font-semibold py-1 ${
                          idx === 0 ? 'text-[#9A6B16]' : 'text-[#5E6A70]'
                        }`}
                      >
                        {wd}
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-7 gap-1">
                    {calendarCells.map((cell) => {
                      const isSelected = value === cell.iso;
                      const isToday =
                        cell.year === today.year &&
                        cell.month === today.month &&
                        cell.day === today.day;
                      const outOfBounds = cell.year < minYear || cell.year > maxYear;

                      return (
                        <button
                          key={cell.iso}
                          type="button"
                          disabled={outOfBounds}
                          onClick={() => selectDate(cell.year, cell.month, cell.day)}
                          className={`h-9 rounded-lg font-mono text-[12.5px] tabular-nums flex items-center justify-center transition-all cursor-pointer disabled:opacity-25 disabled:pointer-events-none ${
                            isSelected
                              ? 'bg-gradient-to-br from-[#007B89] to-[#005B66] text-white font-bold shadow-sm ring-2 ring-[#D8B45B]/60'
                              : isToday
                              ? 'bg-[#EAFBFC] text-[#006874] font-semibold border border-[#006874]/35'
                              : cell.inCurrentMonth
                              ? 'text-[#172126] hover:bg-[#F3F1EC] hover:text-[#006874] font-medium'
                              : 'text-[#A0AAB0] hover:bg-[#F7F5F0]'
                          }`}
                        >
                          {cell.day}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {viewMode === 'months' && (
                <div className="grid grid-cols-3 gap-2 py-1">
                  {MONTHS_SHORT.map((mLabel, idx) => {
                    const mNum = idx + 1;
                    const active = mNum === viewMonth;
                    return (
                      <button
                        key={mLabel}
                        type="button"
                        onClick={() => {
                          setViewMonth(mNum);
                          setViewMode('days');
                        }}
                        className={`py-2.5 rounded-xl font-title text-sm font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#006874] text-white shadow-xs'
                            : 'bg-[#FAF9F6] text-[#172126] border border-[#E5E2DA] hover:border-[#006874] hover:text-[#006874]'
                        }`}
                      >
                        {mLabel}
                      </button>
                    );
                  })}
                </div>
              )}

              {viewMode === 'years' && (
                <div className="flex flex-col gap-2">
                  {/* Quick decade jump strip so reaching any birth year takes 1 tap */}
                  <div className="flex items-center gap-1 overflow-x-auto pb-1">
                    {decades.map((dec) => (
                      <button
                        key={dec}
                        type="button"
                        onClick={() => scrollToDecade(dec)}
                        className="px-2 py-1 rounded-md bg-[#F3F1EC] hover:bg-[#006874] hover:text-white font-mono text-[11px] font-semibold text-[#4F5A60] shrink-0 transition-colors cursor-pointer"
                      >
                        {dec}s
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-4 gap-1.5 max-h-[216px] overflow-y-auto pr-1">
                    {yearsList.map((y) => {
                      const active = y === viewYear;
                      return (
                        <button
                          key={y}
                          ref={active ? activeYearRef : undefined}
                          data-astro-year={y}
                          type="button"
                          onClick={() => {
                            setViewYear(y);
                            setViewMode('months');
                          }}
                          className={`py-2 rounded-lg font-mono text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#006874] text-white shadow-xs'
                              : 'bg-[#FAF9F6] text-[#172126] border border-[#ECE9E2] hover:border-[#006874] hover:text-[#006874]'
                          }`}
                        >
                          {y}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Footer: Quick DD / MM / YYYY Jump + Today Shortcut */}
            <div className="px-3.5 py-2.5 bg-[#FAF9F6] border-t border-[#E5E2DA] flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    value={manualDay}
                    onChange={(e) => setManualDay(e.target.value.replace(/\D/g, ''))}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), applyManualDate())}
                    placeholder="DD"
                    aria-label="Day (DD)"
                    className="w-10 h-8 text-center rounded-lg border border-[#D9E4EB] bg-white font-mono text-xs text-[#172126] focus:outline-none focus:border-[#006874]"
                  />
                  <span className="text-[#7B8488] font-mono text-xs">/</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    value={manualMonth}
                    onChange={(e) => setManualMonth(e.target.value.replace(/\D/g, ''))}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), applyManualDate())}
                    placeholder="MM"
                    aria-label="Month (MM)"
                    className="w-10 h-8 text-center rounded-lg border border-[#D9E4EB] bg-white font-mono text-xs text-[#172126] focus:outline-none focus:border-[#006874]"
                  />
                  <span className="text-[#7B8488] font-mono text-xs">/</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={manualYear}
                    onChange={(e) => setManualYear(e.target.value.replace(/\D/g, ''))}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), applyManualDate())}
                    placeholder="YYYY"
                    aria-label="Year (YYYY)"
                    className="w-14 h-8 text-center rounded-lg border border-[#D9E4EB] bg-white font-mono text-xs text-[#172126] focus:outline-none focus:border-[#006874]"
                  />
                  <button
                    type="button"
                    onClick={applyManualDate}
                    className="h-8 px-2.5 rounded-lg bg-[#006874] hover:bg-[#00545E] text-white font-label text-[11px] font-semibold cursor-pointer transition-colors"
                  >
                    Set
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => selectDate(today.year, today.month, today.day)}
                  className="h-8 px-2.5 rounded-lg border border-[#D9E4EB] bg-white hover:border-[#006874] text-[#006874] font-label text-[11px] font-semibold cursor-pointer transition-colors shrink-0"
                >
                  Today
                </button>
              </div>
              {manualError && <p className="font-mono text-[11px] text-error">{manualError}</p>}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
