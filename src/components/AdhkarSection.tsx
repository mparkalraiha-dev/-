import { useMemo, useState } from 'react';
import { Check, ChevronRight, Copy, RotateCcw } from 'lucide-react';
import { ADHKAR_LIST, DhikrItem } from '../data/islamicData';

interface AdhkarSectionProps {
  onBack?: () => void;
}

const CATEGORIES: DhikrItem['category'][] = [
  'أذكار الصباح',
  'أذكار المساء',
  'أذكار بعد الصلاة',
  'أدعية نبوية',
  'دعاء للسودان والأمة',
];

export default function AdhkarSection({ onBack }: AdhkarSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<DhikrItem['category']>('أذكار الصباح');
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const items = useMemo(
    () => ADHKAR_LIST.filter((item) => item.category === selectedCategory),
    [selectedCategory]
  );

  const handleTap = (item: DhikrItem) => {
    setCounts((prev) => {
      const current = prev[item.id] ?? item.repeat;
      if (current <= 0) return prev;
      return { ...prev, [item.id]: current - 1 };
    });
  };

  const handleResetItem = (item: DhikrItem) => {
    setCounts((prev) => ({ ...prev, [item.id]: item.repeat }));
  };

  const handleResetCategory = () => {
    setCounts((prev) => {
      const next = { ...prev };
      for (const item of items) {
        next[item.id] = item.repeat;
      }
      return next;
    });
  };

  const handleCopy = async (item: DhikrItem) => {
    try {
      await navigator.clipboard.writeText(`${item.text}\n(${item.reference})`);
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
              الأذكار والأدعية
            </h2>
            <p className="text-sm text-[#5C6660] dark:text-[#98A69E]">
              حصن المسلم اليومي مع عداد التكرار التفاعلي
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleResetCategory}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E4E0D8] dark:border-[#1E2B26] bg-white dark:bg-[#131C19] text-sm font-medium inline-flex items-center gap-2 hover:bg-[#F1EFEA] dark:hover:bg-[#1B2723] transition-colors whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-4 h-4" />
          <span>إعادة ضبط القسم</span>
        </button>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
              selectedCategory === cat
                ? 'bg-[#0D6E48] text-white'
                : 'bg-white dark:bg-[#131C19] border border-[#E4E0D8] dark:border-[#1E2B26] text-[#5C6660] dark:text-[#98A69E] hover:text-[#141A17] dark:hover:text-[#ECF1EE]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Adhkar Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {items.map((item) => {
          const remaining = counts[item.id] ?? item.repeat;
          const completed = remaining === 0;
          const progress = Math.round(((item.repeat - remaining) / item.repeat) * 100);

          return (
            <div
              key={item.id}
              className={`rounded-2xl border p-6 flex flex-col justify-between gap-4 transition-colors ${
                completed
                  ? 'border-[#0D6E48]/40 bg-[#0D6E48]/5 dark:bg-[#0D6E48]/15'
                  : 'border-[#E4E0D8] dark:border-[#1E2B26] bg-white dark:bg-[#131C19]'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-[#5C6660] dark:text-[#98A69E]">
                  <span>{item.reference}</span>
                  <span className="tabular-nums">التكرار المطلوب: {item.repeat}</span>
                </div>

                <p className="font-quran text-xl sm:text-2xl leading-[2.05] text-[#141A17] dark:text-[#ECF1EE]">
                  {item.text}
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <div className="h-1.5 w-full rounded-full bg-[#F1EFEA] dark:bg-[#1E2B26] overflow-hidden">
                  <div
                    className="h-full bg-[#0D6E48] dark:bg-[#4BC298] transition-all duration-200"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => handleTap(item)}
                    disabled={completed}
                    className={`flex-1 min-h-[48px] px-4 py-2.5 rounded-xl font-bold text-sm transition-transform active:scale-[0.98] inline-flex items-center justify-center gap-2 ${
                      completed
                        ? 'bg-[#0D6E48] text-white cursor-default'
                        : 'bg-[#0D6E48] hover:bg-[#0B4835] text-white'
                    }`}
                  >
                    {completed ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>أتممت الذكر</span>
                      </>
                    ) : (
                      <span className="tabular-nums">اضغط للعد · المتبقي {remaining}</span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleResetItem(item)}
                    className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-xl border border-[#E4E0D8] dark:border-[#1E2B26] hover:bg-[#F1EFEA] dark:hover:bg-[#1B2723] transition-colors"
                    aria-label="إعادة عداد هذا الذكر"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopy(item)}
                    className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-xl border border-[#E4E0D8] dark:border-[#1E2B26] hover:bg-[#F1EFEA] dark:hover:bg-[#1B2723] transition-colors"
                    aria-label="نسخ الذكر"
                  >
                    {copiedId === item.id ? (
                      <Check className="w-4 h-4 text-[#0D6E48] dark:text-[#4BC298]" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
