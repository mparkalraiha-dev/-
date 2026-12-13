import { useMemo, useState } from 'react';
import { Check, ChevronRight, Copy, Heart, Search } from 'lucide-react';
import { HADITHS, HadithItem } from '../data/islamicData';

interface HadithSectionProps {
  onBack?: () => void;
}

const FAV_HADITHS_KEY = 'sudan_jannah_fav_hadiths';
const CATEGORIES: Array<'الكل' | HadithItem['category']> = [
  'الكل',
  'الإيمان والذكر',
  'الصدقة والإحسان',
  'الأخلاق والمعاملات',
  'الدعاء والبركة',
];

export default function HadithSection({ onBack }: HadithSectionProps) {
  const [category, setCategory] = useState<'الكل' | HadithItem['category']>('الكل');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(FAV_HADITHS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const filtered = useMemo(() => {
    return HADITHS.filter((h) => {
      const matchCat = category === 'الكل' || h.category === category;
      const q = search.trim();
      const matchSearch =
        !q ||
        h.title.includes(q) ||
        h.text.includes(q) ||
        h.narrator.includes(q) ||
        h.benefit.includes(q);
      return matchCat && matchSearch;
    });
  }, [category, search]);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      localStorage.setItem(FAV_HADITHS_KEY, JSON.stringify(next));
      return next;
    });
  };

  const handleCopy = async (item: HadithItem) => {
    const content = `${item.title}\n«${item.text}»\nالراوي: ${item.narrator} — ${item.source}`;
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // ignore
    }
  };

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
              الأحاديث النبوية الشريفة
            </h2>
            <p className="text-sm text-[#5C6660] dark:text-[#98A69E]">
              مختارات صحيحة في الإيمان والصدقة وحسن الخلق
            </p>
          </div>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#5C6660] dark:text-[#98A69E] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث في الأحاديث..."
            className="w-full min-h-[44px] pr-10 pl-3 py-2 rounded-xl border border-[#E4E0D8] dark:border-[#1E2B26] bg-white dark:bg-[#131C19] text-sm focus:outline-none focus:ring-2 focus:ring-[#0D6E48]"
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
              category === cat
                ? 'bg-[#0D6E48] text-white'
                : 'bg-white dark:bg-[#131C19] border border-[#E4E0D8] dark:border-[#1E2B26] text-[#5C6660] dark:text-[#98A69E] hover:text-[#141A17] dark:hover:text-[#ECF1EE]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#E4E0D8] dark:border-[#1E2B26] bg-white dark:bg-[#131C19] p-12 text-center text-sm text-[#5C6660] dark:text-[#98A69E]">
          لا توجد أحاديث مطابقة لبحثك. جرّب كلمة أخرى أو اختر تصنيف «الكل».
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((item) => {
            const isFav = favorites.includes(item.id);
            const isCopied = copiedId === item.id;
            return (
              <article
                key={item.id}
                className="rounded-2xl border border-[#E4E0D8] dark:border-[#1E2B26] bg-white dark:bg-[#131C19] p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#5C6660] dark:text-[#98A69E]">
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.source}</span>
                  </div>

                  <h3 className="text-lg font-bold text-[#141A17] dark:text-[#ECF1EE]">
                    {item.title}
                  </h3>

                  <p className="font-quran text-xl leading-[2] text-[#0D6E48] dark:text-[#4BC298]">
                    «{item.text}»
                  </p>

                  <p className="text-sm text-[#5C6660] dark:text-[#98A69E] leading-relaxed">
                    {item.benefit}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E4E0D8] dark:border-[#1E2B26] flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-[#5C6660] dark:text-[#98A69E] truncate">
                    عن {item.narrator}
                  </span>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleFavorite(item.id)}
                      className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl transition-colors ${
                        isFav
                          ? 'text-rose-600 bg-rose-50 dark:bg-rose-950/40'
                          : 'text-[#5C6660] dark:text-[#98A69E] hover:bg-[#F1EFEA] dark:hover:bg-[#1B2723]'
                      }`}
                      aria-label={isFav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
                    >
                      <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopy(item)}
                      className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 text-[#141A17] dark:text-[#ECF1EE] hover:bg-[#F1EFEA] dark:hover:bg-[#1B2723] transition-colors whitespace-nowrap"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-4 h-4 text-[#0D6E48] dark:text-[#4BC298]" />
                          <span>تم النسخ</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>نسخ</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
