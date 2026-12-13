import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Bookmark, BookmarkCheck, Minus, Plus, Search, ChevronRight } from 'lucide-react';
import { ALL_SURAHS_META, BUILTIN_SURAHS, SurahDetail } from '../data/islamicData';

interface QuranSectionProps {
  onBack?: () => void;
}

const BOOKMARK_KEY = 'sudan_jannah_quran_bookmark';

function toArabicNumerals(num: number): string {
  return num.toString().replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
}

export default function QuranSection({ onBack }: QuranSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSurahNum, setSelectedSurahNum] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(BOOKMARK_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return typeof parsed.surah === 'number' ? parsed.surah : 1;
      }
    } catch {
      // ignore
    }
    return 1;
  });
  const [fontSize, setFontSize] = useState<number>(26);
  const [cache, setCache] = useState<Record<number, SurahDetail>>(BUILTIN_SURAHS);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [bookmarkedSurah, setBookmarkedSurah] = useState<number | null>(() => {
    try {
      const saved = localStorage.getItem(BOOKMARK_KEY);
      if (saved) {
        return JSON.parse(saved).surah ?? null;
      }
    } catch {
      return null;
    }
    return null;
  });

  const filteredSurahs = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return ALL_SURAHS_META;
    return ALL_SURAHS_META.filter(
      (s) => s.name.includes(q) || s.number.toString() === q
    );
  }, [searchQuery]);

  const currentMeta = useMemo(
    () => ALL_SURAHS_META.find((s) => s.number === selectedSurahNum) || ALL_SURAHS_META[0],
    [selectedSurahNum]
  );

  const currentDetail = cache[selectedSurahNum] || null;

  useEffect(() => {
    let cancelled = false;
    if (cache[selectedSurahNum]) {
      setFetchError(null);
      setLoading(false);
      return;
    }

    async function loadSurah() {
      setLoading(true);
      setFetchError(null);
      try {
        const res = await fetch(
          `https://api.alquran.cloud/v1/surah/${selectedSurahNum}/quran-uthmani`
        );
        if (!res.ok) throw new Error('تعذر تحميل السورة');
        const json = await res.json();
        const ayahs: string[] = (json?.data?.ayahs || []).map((a: { text: string }) => a.text);
        if (!ayahs.length) throw new Error('بيانات غير متوفرة');

        if (!cancelled) {
          const meta = ALL_SURAHS_META.find((s) => s.number === selectedSurahNum)!;
          setCache((prev) => ({
            ...prev,
            [selectedSurahNum]: {
              ...meta,
              bismillah: selectedSurahNum !== 1 && selectedSurahNum !== 9,
              ayahs,
            },
          }));
        }
      } catch {
        if (!cancelled) {
          setFetchError(
            'هذه السورة تتطلب اتصالاً بالإنترنت لتحميل نصها الكامل، بينما السور المدمجة (الفاتحة وقصار المفصل) متاحة دائماً دون إنترنت.'
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadSurah();
    return () => {
      cancelled = true;
    };
  }, [selectedSurahNum, cache]);

  const handleToggleBookmark = () => {
    if (bookmarkedSurah === selectedSurahNum) {
      localStorage.removeItem(BOOKMARK_KEY);
      setBookmarkedSurah(null);
    } else {
      localStorage.setItem(BOOKMARK_KEY, JSON.stringify({ surah: selectedSurahNum }));
      setBookmarkedSurah(selectedSurahNum);
    }
  };

  const builtinNumbers = useMemo(() => new Set(Object.keys(BUILTIN_SURAHS).map(Number)), []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4E0D8] dark:border-[#1E2B26] pb-4">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[#E4E0D8] dark:border-[#1E2B26] bg-white dark:bg-[#131C19] hover:bg-[#F1EFEA] dark:hover:bg-[#1B2723] transition-colors"
              aria-label="العودة إلى الصفحة الرئيسية"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#141A17] dark:text-[#ECF1EE]">
              القرآن الكريم
            </h2>
            <p className="text-sm text-[#5C6660] dark:text-[#98A69E]">
              تلاوة ميسرة مع علامة الحفظ وتكبير الخط
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFontSize((f) => Math.max(18, f - 2))}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[#E4E0D8] dark:border-[#1E2B26] bg-white dark:bg-[#131C19] hover:bg-[#F1EFEA] dark:hover:bg-[#1B2723] transition-colors"
            aria-label="تصغير الخط"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="text-xs font-medium tabular-nums px-2 text-[#5C6660] dark:text-[#98A69E]">
            {fontSize}px
          </span>
          <button
            type="button"
            onClick={() => setFontSize((f) => Math.min(40, f + 2))}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[#E4E0D8] dark:border-[#1E2B26] bg-white dark:bg-[#131C19] hover:bg-[#F1EFEA] dark:hover:bg-[#1B2723] transition-colors"
            aria-label="تكبير الخط"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleToggleBookmark}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
              bookmarkedSurah === selectedSurahNum
                ? 'bg-[#0D6E48] text-white'
                : 'border border-[#E4E0D8] dark:border-[#1E2B26] bg-white dark:bg-[#131C19] text-[#141A17] dark:text-[#ECF1EE] hover:bg-[#F1EFEA] dark:hover:bg-[#1B2723]'
            }`}
          >
            {bookmarkedSurah === selectedSurahNum ? (
              <>
                <BookmarkCheck className="w-4 h-4" />
                <span>محفوظة</span>
              </>
            ) : (
              <>
                <Bookmark className="w-4 h-4" />
                <span>حفظ الموضع</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Surah List Sidebar */}
        <aside className="lg:col-span-4 rounded-2xl border border-[#E4E0D8] dark:border-[#1E2B26] bg-white dark:bg-[#131C19] p-4 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#5C6660] dark:text-[#98A69E] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث باسم السورة أو رقمها..."
              className="w-full min-h-[44px] pr-10 pl-3 py-2 rounded-xl border border-[#E4E0D8] dark:border-[#1E2B26] bg-[#F8F7F4] dark:bg-[#0B1210] text-sm focus:outline-none focus:ring-2 focus:ring-[#0D6E48]"
            />
          </div>

          <div className="max-h-[420px] lg:max-h-[540px] overflow-y-auto divide-y divide-[#E4E0D8]/70 dark:divide-[#1E2B26]/70 pr-1">
            {filteredSurahs.map((surah) => {
              const isSelected = surah.number === selectedSurahNum;
              const isOfflineReady = builtinNumbers.has(surah.number);
              return (
                <button
                  key={surah.number}
                  type="button"
                  onClick={() => setSelectedSurahNum(surah.number)}
                  className={`w-full min-h-[52px] px-3 py-2.5 flex items-center justify-between text-right transition-colors rounded-xl my-0.5 ${
                    isSelected
                      ? 'bg-[#0D6E48] text-white'
                      : 'hover:bg-[#F1EFEA] dark:hover:bg-[#1B2723] text-[#141A17] dark:text-[#ECF1EE]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold tabular-nums ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : 'bg-[#F1EFEA] dark:bg-[#1B2723] text-[#0D6E48] dark:text-[#4BC298]'
                      }`}
                    >
                      {surah.number}
                    </span>
                    <div>
                      <div className="font-bold text-sm">سورة {surah.name}</div>
                      <div
                        className={`text-xs ${
                          isSelected ? 'text-white/80' : 'text-[#5C6660] dark:text-[#98A69E]'
                        }`}
                      >
                        {surah.revelationType} · {surah.ayahCount} آية
                        {isOfflineReady ? ' · متاحة دون نت' : ''}
                      </div>
                    </div>
                  </div>
                  {bookmarkedSurah === surah.number && (
                    <BookmarkCheck
                      className={`w-4 h-4 shrink-0 ${
                        isSelected ? 'text-white' : 'text-[#B68D40]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Mushaf Reading Pane */}
        <section className="lg:col-span-8 rounded-2xl border border-[#E4E0D8] dark:border-[#1E2B26] bg-white dark:bg-[#131C19] p-6 sm:p-8 min-h-[460px]">
          <div className="text-center pb-6 border-b border-[#E4E0D8] dark:border-[#1E2B26] space-y-2">
            <div className="text-xs font-medium text-[#B68D40]">
              السورة رقم {currentMeta.number} · {currentMeta.revelationType} · {currentMeta.ayahCount} آية
            </div>
            <h3 className="font-quran text-3xl sm:text-4xl font-bold text-[#0D6E48] dark:text-[#4BC298]">
              سورة {currentMeta.name}
            </h3>
          </div>

          {loading ? (
            <div className="py-20 text-center space-y-3 text-[#5C6660] dark:text-[#98A69E]">
              <BookOpen className="w-8 h-8 mx-auto text-[#0D6E48] dark:text-[#4BC298] animate-pulse" />
              <p className="text-sm">جاري تحميل آيات السورة الكريمة...</p>
            </div>
          ) : fetchError && !currentDetail ? (
            <div className="py-16 text-center space-y-4 max-w-md mx-auto">
              <p className="text-sm text-[#5C6660] dark:text-[#98A69E] leading-relaxed">
                {fetchError}
              </p>
              <button
                type="button"
                onClick={() => setSelectedSurahNum(1)}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0E5A43] text-white text-sm font-medium hover:bg-[#0B4835] transition-colors"
              >
                الانتقال إلى سورة الفاتحة
              </button>
            </div>
          ) : currentDetail ? (
            <div className="pt-6 space-y-6">
              {currentDetail.bismillah && (
                <p className="font-quran text-center text-2xl sm:text-3xl text-[#141A17] dark:text-[#ECF1EE]">
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </p>
              )}

              <div
                className="font-quran text-right text-[#141A17] dark:text-[#ECF1EE] leading-[2.3]"
                style={{ fontSize: `${fontSize}px` }}
              >
                {currentDetail.ayahs.map((ayah, idx) => (
                  <span key={idx} className="inline">
                    {ayah}{' '}
                    <span className="inline-flex items-center justify-center text-[0.65em] text-[#B68D40] mx-1.5 font-sans tabular-nums">
                      ﴿{toArabicNumerals(idx + 1)}﴾
                    </span>{' '}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
