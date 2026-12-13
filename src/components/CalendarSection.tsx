import { useMemo, useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, ArrowLeftRight } from 'lucide-react';
import {
  buildGregorianMonthDays,
  buildHijriMonthDays,
  DualDateInfo,
  findGregorianForHijri,
  getDualDateInfo,
  GREGORIAN_MONTHS_AR,
  HIJRI_MONTHS_AR,
  WEEKDAYS_SAT_START,
} from '../utils/hijriCalendar';

type CalendarMode = 'hijri' | 'gregorian';

export default function CalendarSection() {
  const today = useMemo(() => new Date(), []);
  const todayInfo = useMemo(() => getDualDateInfo(today, today), [today]);

  const [mode, setMode] = useState<CalendarMode>('hijri');
  const [hijriYear, setHijriYear] = useState(todayInfo.hYear);
  const [hijriMonth, setHijriMonth] = useState(todayInfo.hMonth);
  const [gregYear, setGregYear] = useState(todayInfo.gYear);
  const [gregMonth, setGregMonth] = useState(todayInfo.gMonth);
  const [selectedDay, setSelectedDay] = useState<DualDateInfo>(todayInfo);

  // Date Converter state
  const [convDir, setConvDir] = useState<'g2h' | 'h2g'>('g2h');
  const [convGDate, setConvGDate] = useState(() => {
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  });
  const [convHYear, setConvHYear] = useState(todayInfo.hYear);
  const [convHMonth, setConvHMonth] = useState(todayInfo.hMonth);
  const [convHDay, setConvHDay] = useState(todayInfo.hDay);

  const monthData = useMemo(() => {
    if (mode === 'hijri') {
      return buildHijriMonthDays(hijriYear, hijriMonth, today);
    }
    return buildGregorianMonthDays(gregYear, gregMonth, today);
  }, [mode, hijriYear, hijriMonth, gregYear, gregMonth, today]);

  const currentMonthTitle = useMemo(() => {
    if (mode === 'hijri') {
      return `${HIJRI_MONTHS_AR[hijriMonth - 1]} ${hijriYear} هـ`;
    }
    return `${GREGORIAN_MONTHS_AR[gregMonth - 1]} ${gregYear} م`;
  }, [mode, hijriYear, hijriMonth, gregYear, gregMonth]);

  const secondaryMonthSpan = useMemo(() => {
    const days = monthData.days;
    if (!days.length) return '';
    const first = days[0];
    const last = days[days.length - 1];

    if (mode === 'hijri') {
      if (first.gMonth === last.gMonth && first.gYear === last.gYear) {
        return `${first.gMonthName} ${first.gYear} م`;
      }
      return `${first.gMonthName} – ${last.gMonthName} ${last.gYear} م`;
    } else {
      if (first.hMonth === last.hMonth && first.hYear === last.hYear) {
        return `${first.hMonthName} ${first.hYear} هـ`;
      }
      return `${first.hMonthName} – ${last.hMonthName} ${last.hYear} هـ`;
    }
  }, [monthData.days, mode]);

  const handlePrevMonth = () => {
    if (mode === 'hijri') {
      if (hijriMonth === 1) {
        setHijriMonth(12);
        setHijriYear((y) => y - 1);
      } else {
        setHijriMonth((m) => m - 1);
      }
    } else {
      if (gregMonth === 1) {
        setGregMonth(12);
        setGregYear((y) => y - 1);
      } else {
        setGregMonth((m) => m - 1);
      }
    }
  };

  const handleNextMonth = () => {
    if (mode === 'hijri') {
      if (hijriMonth === 12) {
        setHijriMonth(1);
        setHijriYear((y) => y + 1);
      } else {
        setHijriMonth((m) => m + 1);
      }
    } else {
      if (gregMonth === 12) {
        setGregMonth(1);
        setGregYear((y) => y + 1);
      } else {
        setGregMonth((m) => m + 1);
      }
    }
  };

  const handleGoToday = () => {
    setHijriYear(todayInfo.hYear);
    setHijriMonth(todayInfo.hMonth);
    setGregYear(todayInfo.gYear);
    setGregMonth(todayInfo.gMonth);
    setSelectedDay(todayInfo);
  };

  const convertedResult = useMemo(() => {
    if (convDir === 'g2h') {
      const parts = convGDate.split('-').map(Number);
      if (parts.length !== 3 || parts.some(isNaN)) return null;
      const d = new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);
      if (isNaN(d.getTime())) return null;
      return getDualDateInfo(d, today);
    } else {
      const d = findGregorianForHijri(convHYear, convHMonth, convHDay);
      if (!d) return null;
      return getDualDateInfo(d, today);
    }
  }, [convDir, convGDate, convHYear, convHMonth, convHDay, today]);

  const monthOccasions = useMemo(() => {
    return monthData.days.filter((d) => d.occasion !== null);
  }, [monthData.days]);

  return (
    <div className="space-y-6">
      {/* Today Banner */}
      <section className="rounded-2xl border border-[#0D6E48]/25 bg-[#0D6E48] text-white p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-white/80">
              <CalendarIcon className="w-4 h-4" />
              <span>تاريخ اليوم</span>
              <span aria-hidden="true">·</span>
              <span>{todayInfo.weekdayName}</span>
            </div>
            <h2 className="font-quran text-3xl sm:text-4xl font-bold">
              {todayInfo.hDay} {todayInfo.hMonthName} {todayInfo.hYear} هـ
            </h2>
            <p className="text-base text-white/85 tabular-nums">
              الموافق {todayInfo.gDay} {todayInfo.gMonthName} {todayInfo.gYear} م
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMode('hijri')}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${
                mode === 'hijri'
                  ? 'bg-white text-[#0D6E48]'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              التقويم الهجري
            </button>
            <button
              type="button"
              onClick={() => setMode('gregorian')}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${
                mode === 'gregorian'
                  ? 'bg-white text-[#0D6E48]'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              التقويم الميلادي
            </button>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Dual Calendar Grid */}
        <section className="lg:col-span-8 rounded-2xl border border-[#E4E0D8] dark:border-[#1E2B26] bg-white dark:bg-[#131C19] p-4 sm:p-6 space-y-5">
          {/* Month Header & Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E4E0D8] dark:border-[#1E2B26]">
            <div>
              <h3 className="text-xl font-bold text-[#141A17] dark:text-[#ECF1EE]">
                {currentMonthTitle}
              </h3>
              <p className="text-xs text-[#5C6660] dark:text-[#98A69E] mt-0.5">
                {secondaryMonthSpan}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[#E4E0D8] dark:border-[#1E2B26] hover:bg-[#F1EFEA] dark:hover:bg-[#1B2723] transition-colors"
                aria-label="الشهر السابق"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleGoToday}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E4E0D8] dark:border-[#1E2B26] text-sm font-medium hover:bg-[#F1EFEA] dark:hover:bg-[#1B2723] transition-colors whitespace-nowrap"
              >
                اليوم
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[#E4E0D8] dark:border-[#1E2B26] hover:bg-[#F1EFEA] dark:hover:bg-[#1B2723] transition-colors"
                aria-label="الشهر التالي"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1.5 text-center">
            {WEEKDAYS_SAT_START.map((day) => (
              <div
                key={day}
                className={`py-2 text-xs font-bold ${
                  day === 'الجمعة'
                    ? 'text-[#0D6E48] dark:text-[#4BC298]'
                    : 'text-[#5C6660] dark:text-[#98A69E]'
                }`}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: monthData.leadingEmpty }).map((_, idx) => (
              <div key={`empty-${idx}`} className="min-h-[58px] sm:min-h-[68px]" />
            ))}

            {monthData.days.map((day) => {
              const isSelected =
                selectedDay.gYear === day.gYear &&
                selectedDay.gMonth === day.gMonth &&
                selectedDay.gDay === day.gDay;

              const primaryNum = mode === 'hijri' ? day.hDay : day.gDay;
              const secondaryNum = mode === 'hijri' ? day.gDay : day.hDay;

              return (
                <button
                  key={`${day.gYear}-${day.gMonth}-${day.gDay}`}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`min-h-[58px] sm:min-h-[68px] p-1.5 sm:p-2 rounded-xl border text-center flex flex-col items-center justify-between transition-colors relative ${
                    day.isToday
                      ? 'border-[#0D6E48] bg-[#0D6E48] text-white'
                      : isSelected
                      ? 'border-[#0D6E48] bg-[#0D6E48]/10 dark:bg-[#0D6E48]/25 text-[#141A17] dark:text-[#ECF1EE]'
                      : day.isWhiteDay
                      ? 'border-[#B68D40]/40 bg-[#B68D40]/10 text-[#141A17] dark:text-[#ECF1EE] hover:bg-[#B68D40]/20'
                      : 'border-[#E4E0D8]/70 dark:border-[#1E2B26] bg-[#F8F7F4]/60 dark:bg-[#0B1210]/60 text-[#141A17] dark:text-[#ECF1EE] hover:bg-[#F1EFEA] dark:hover:bg-[#1B2723]'
                  }`}
                >
                  <span className="text-base sm:text-lg font-bold tabular-nums leading-none mt-0.5">
                    {primaryNum}
                  </span>
                  <span
                    className={`text-[11px] tabular-nums leading-none ${
                      day.isToday
                        ? 'text-white/85'
                        : 'text-[#5C6660] dark:text-[#98A69E]'
                    }`}
                  >
                    {secondaryNum}
                  </span>
                  {day.occasion && (
                    <span
                      className={`text-[9px] leading-none truncate max-w-full ${
                        day.isToday ? 'text-white' : 'text-[#B68D40]'
                      }`}
                    >
                      ★
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="pt-3 border-t border-[#E4E0D8] dark:border-[#1E2B26] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#5C6660] dark:text-[#98A69E]">
            <span>الرقم الكبير: {mode === 'hijri' ? 'الهجري' : 'الميلادي'}</span>
            <span aria-hidden="true">·</span>
            <span>الرقم الصغير: {mode === 'hijri' ? 'الميلادي' : 'الهجري'}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#B68D40] font-medium">الإطار الذهبي: الأيام البيض (١٣-١٤-١٥)</span>
          </div>
        </section>

        {/* Side Details & Date Converter */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Selected Day Card */}
          <div className="rounded-2xl border border-[#E4E0D8] dark:border-[#1E2B26] bg-white dark:bg-[#131C19] p-6 space-y-4">
            <div className="text-xs font-medium text-[#5C6660] dark:text-[#98A69E]">
              تفاصيل اليوم المحدد · {selectedDay.weekdayName}
            </div>
            <div>
              <div className="font-quran text-2xl font-bold text-[#0D6E48] dark:text-[#4BC298]">
                {selectedDay.hDay} {selectedDay.hMonthName} {selectedDay.hYear} هـ
              </div>
              <div className="text-sm text-[#5C6660] dark:text-[#98A69E] mt-1 tabular-nums">
                {selectedDay.gDay} {selectedDay.gMonthName} {selectedDay.gYear} م
              </div>
            </div>

            {(selectedDay.occasion ||
              selectedDay.isFriday ||
              selectedDay.isWhiteDay ||
              selectedDay.isMonOrThu) && (
              <div className="pt-3 border-t border-[#E4E0D8] dark:border-[#1E2B26] space-y-1.5 text-sm">
                {selectedDay.occasion && (
                  <div className="font-bold text-[#B68D40]">
                    مناسبة: {selectedDay.occasion}
                  </div>
                )}
                {selectedDay.isFriday && (
                  <div className="text-[#0D6E48] dark:text-[#4BC298] font-medium">
                    يوم الجمعة المبارك — الإكثار من الصلاة على النبي ﷺ وسورة الكهف
                  </div>
                )}
                {selectedDay.isWhiteDay && (
                  <div className="text-[#5C6660] dark:text-[#98A69E]">
                    من الأيام البيض المستحب صيامها ({selectedDay.hDay} هـ)
                  </div>
                )}
                {selectedDay.isMonOrThu && !selectedDay.isWhiteDay && (
                  <div className="text-[#5C6660] dark:text-[#98A69E]">
                    تُعرض فيه الأعمال — يستحب صيامه تطوعاً
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Bidirectional Date Converter */}
          <div className="rounded-2xl border border-[#E4E0D8] dark:border-[#1E2B26] bg-white dark:bg-[#131C19] p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[#141A17] dark:text-[#ECF1EE]">
                محوّل التاريخ
              </h3>
              <button
                type="button"
                onClick={() => setConvDir((d) => (d === 'g2h' ? 'h2g' : 'g2h'))}
                className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#E4E0D8] dark:border-[#1E2B26] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#F1EFEA] dark:hover:bg-[#1B2723] transition-colors"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>{convDir === 'g2h' ? 'ميلادي ← هجري' : 'هجري ← ميلادي'}</span>
              </button>
            </div>

            {convDir === 'g2h' ? (
              <div className="space-y-2">
                <label
                  htmlFor="conv-g-date"
                  className="block text-xs text-[#5C6660] dark:text-[#98A69E]"
                >
                  اختر التاريخ الميلادي
                </label>
                <input
                  id="conv-g-date"
                  type="date"
                  value={convGDate}
                  onChange={(e) => setConvGDate(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#E4E0D8] dark:border-[#1E2B26] bg-[#F8F7F4] dark:bg-[#0B1210] text-sm tabular-nums"
                />
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] text-[#5C6660] dark:text-[#98A69E] mb-1">
                    اليوم
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={convHDay}
                    onChange={(e) => setConvHDay(Math.max(1, Math.min(30, Number(e.target.value) || 1)))}
                    className="w-full min-h-[44px] px-2.5 py-2 rounded-xl border border-[#E4E0D8] dark:border-[#1E2B26] bg-[#F8F7F4] dark:bg-[#0B1210] text-sm tabular-nums text-center"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#5C6660] dark:text-[#98A69E] mb-1">
                    الشهر
                  </label>
                  <select
                    value={convHMonth}
                    onChange={(e) => setConvHMonth(Number(e.target.value))}
                    className="w-full min-h-[44px] px-2 py-2 rounded-xl border border-[#E4E0D8] dark:border-[#1E2B26] bg-[#F8F7F4] dark:bg-[#0B1210] text-xs"
                  >
                    {HIJRI_MONTHS_AR.map((m, i) => (
                      <option key={m} value={i + 1}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-[#5C6660] dark:text-[#98A69E] mb-1">
                    السنة هـ
                  </label>
                  <input
                    type="number"
                    min={1350}
                    max={1500}
                    value={convHYear}
                    onChange={(e) => setConvHYear(Number(e.target.value) || 1448)}
                    className="w-full min-h-[44px] px-2.5 py-2 rounded-xl border border-[#E4E0D8] dark:border-[#1E2B26] bg-[#F8F7F4] dark:bg-[#0B1210] text-sm tabular-nums text-center"
                  />
                </div>
              </div>
            )}

            <div className="rounded-xl bg-[#F8F7F4] dark:bg-[#0B1210] p-4 border border-[#E4E0D8] dark:border-[#1E2B26]">
              {convertedResult ? (
                <div className="space-y-1">
                  <div className="text-xs text-[#5C6660] dark:text-[#98A69E]">
                    {convertedResult.weekdayName}
                  </div>
                  <div className="font-bold text-base text-[#0E5A43] dark:text-[#4BC298]">
                    {convDir === 'g2h'
                      ? `${convertedResult.hDay} ${convertedResult.hMonthName} ${convertedResult.hYear} هـ`
                      : `${convertedResult.gDay} ${convertedResult.gMonthName} ${convertedResult.gYear} م`}
                  </div>
                </div>
              ) : (
                <div className="text-xs text-[#5C6660] dark:text-[#98A69E]">
                  تأكد من إدخال تاريخ صحيح لعرض النتيجة.
                </div>
              )}
            </div>
          </div>

          {/* Occasions this month */}
          {monthOccasions.length > 0 && (
            <div className="rounded-2xl border border-[#E4E0D8] dark:border-[#1E2B26] bg-white dark:bg-[#131C19] p-6 space-y-3">
              <h3 className="text-base font-bold text-[#141A17] dark:text-[#ECF1EE]">
                مناسبات هذا الشهر
              </h3>
              <ul className="divide-y divide-[#E4E0D8] dark:divide-[#1E2B26] text-sm">
                {monthOccasions.map((d) => (
                  <li
                    key={`${d.hMonth}-${d.hDay}`}
                    className="py-2.5 flex items-center justify-between gap-2"
                  >
                    <span className="font-medium text-[#141A17] dark:text-[#ECF1EE]">
                      {d.occasion}
                    </span>
                    <span className="text-xs text-[#5C6660] dark:text-[#98A69E] tabular-nums shrink-0">
                      {d.hDay} {d.hMonthName}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
