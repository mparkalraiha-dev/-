import { useEffect, useState } from 'react';
import { ChevronRight, Plus, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { TASBIH_PRESETS } from '../data/islamicData';

interface TasbihSectionProps {
  onBack?: () => void;
}

const TASBIH_STORAGE_KEY = 'sudan_jannah_tasbih_state';

function playSubtleClick() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, ctx.currentTime);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.055);
  } catch {
    // ignore audio failures
  }
}

export default function TasbihSection({ onBack }: TasbihSectionProps) {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(TASBIH_PRESETS[0].id);
  const [customPhrase, setCustomPhrase] = useState<string>('');
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [target, setTarget] = useState<number>(33); // 0 = infinity
  const [count, setCount] = useState<number>(0);
  const [totalLifetime, setTotalLifetime] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(TASBIH_STORAGE_KEY);
      if (saved) return JSON.parse(saved).totalLifetime || 0;
    } catch {
      // ignore
    }
    return 0;
  });
  const [rounds, setRounds] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(TASBIH_STORAGE_KEY);
      if (saved) return JSON.parse(saved).rounds || 0;
    } catch {
      // ignore
    }
    return 0;
  });
  const [soundEnabled, setSoundEnabled] = useState(true);

  useEffect(() => {
    try {
      localStorage.setItem(
        TASBIH_STORAGE_KEY,
        JSON.stringify({ totalLifetime, rounds })
      );
    } catch {
      // ignore
    }
  }, [totalLifetime, rounds]);

  const activePreset = TASBIH_PRESETS.find((p) => p.id === selectedPresetId) || TASBIH_PRESETS[0];
  const activePhrase = isCustomMode && customPhrase.trim() ? customPhrase.trim() : activePreset.phrase;

  const progressRatio = target > 0 ? Math.min(1, count / target) : (count % 33) / 33;
  const radius = 104;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progressRatio);

  const handleTap = () => {
    if (soundEnabled) playSubtleClick();
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(15);
    }

    setTotalLifetime((prev) => prev + 1);

    if (target > 0 && count + 1 >= target) {
      setCount(0);
      setRounds((r) => r + 1);
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([25, 40, 25]);
      }
    } else {
      setCount((c) => c + 1);
    }
  };

  const handleSelectPreset = (id: string, defaultTarget: number) => {
    setIsCustomMode(false);
    setSelectedPresetId(id);
    setTarget(defaultTarget);
    setCount(0);
  };

  const handleResetSession = () => {
    setCount(0);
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
              السبحة الإلكترونية
            </h2>
            <p className="text-sm text-[#5C6660] dark:text-[#98A69E]">
              عداد تسبيح تفاعلي مع حفظ مجموع التسبيحات تلقائياً
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSoundEnabled((s) => !s)}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E4E0D8] dark:border-[#1E2B26] bg-white dark:bg-[#131C19] text-sm font-medium inline-flex items-center gap-2 hover:bg-[#F1EFEA] dark:hover:bg-[#1B2723] transition-colors whitespace-nowrap shrink-0"
        >
          {soundEnabled ? (
            <>
              <Volume2 className="w-4 h-4 text-[#0D6E48] dark:text-[#4BC298]" />
              <span>الصوت مفعّل</span>
            </>
          ) : (
            <>
              <VolumeX className="w-4 h-4 text-[#5C6660]" />
              <span>الصوت صامت</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Tactile Counter */}
        <section className="lg:col-span-7 rounded-2xl border border-[#E4E0D8] dark:border-[#1E2B26] bg-white dark:bg-[#131C19] p-6 sm:p-8 flex flex-col items-center text-center space-y-6">
          <div className="space-y-1.5">
            <h3 className="font-quran text-3xl sm:text-4xl font-bold text-[#0D6E48] dark:text-[#4BC298]">
              {activePhrase}
            </h3>
            {!isCustomMode && (
              <p className="text-xs sm:text-sm text-[#5C6660] dark:text-[#98A69E]">
                {activePreset.virtue}
              </p>
            )}
          </div>

          {/* Interactive Circular Tasbih Button */}
          <button
            type="button"
            onClick={handleTap}
            className="relative w-64 h-64 rounded-full flex items-center justify-center focus:outline-none focus-visible:ring-4 focus-visible:ring-[#0D6E48]/40 active:scale-[0.97] transition-transform select-none cursor-pointer group"
            aria-label="اضغط للتسبيح"
          >
            <svg className="w-full h-full -rotate-90" viewBox="0 0 240 240">
              <circle
                cx="120"
                cy="120"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="12"
                className="text-[#F1EFEA] dark:text-[#1E2B26]"
              />
              <circle
                cx="120"
                cy="120"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="text-[#0D6E48] dark:text-[#4BC298] transition-all duration-150"
              />
            </svg>

            <div className="absolute inset-5 rounded-full bg-[#F8F7F4] dark:bg-[#0B1210] border border-[#E4E0D8] dark:border-[#1E2B26] flex flex-col items-center justify-center group-hover:bg-[#F1EFEA] dark:group-hover:bg-[#17231F] transition-colors">
              <span className="text-5xl sm:text-6xl font-bold tabular-nums text-[#141A17] dark:text-[#ECF1EE]">
                {count}
              </span>
              <span className="text-xs font-medium text-[#5C6660] dark:text-[#98A69E] mt-2 tabular-nums">
                {target > 0 ? `الهدف: ${target}` : 'عداد مفتوح'}
              </span>
              <span className="text-xs text-[#0D6E48] dark:text-[#4BC298] font-medium mt-1">
                اضغط للتسبيح
              </span>
            </div>
          </button>

          {/* Target Selector & Reset */}
          <div className="w-full flex flex-wrap items-center justify-center gap-2 pt-2">
            {[33, 99, 100, 0].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  setTarget(val);
                  setCount(0);
                }}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium tabular-nums transition-colors ${
                  target === val
                    ? 'bg-[#0D6E48] text-white'
                    : 'border border-[#E4E0D8] dark:border-[#1E2B26] bg-[#F8F7F4] dark:bg-[#0B1210] text-[#5C6660] dark:text-[#98A69E] hover:text-[#141A17] dark:hover:text-[#ECF1EE]'
                }`}
              >
                {val === 0 ? 'مفتوح' : val}
              </button>
            ))}

            <button
              type="button"
              onClick={handleResetSession}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E4E0D8] dark:border-[#1E2B26] text-sm font-medium inline-flex items-center gap-1.5 hover:bg-[#F1EFEA] dark:hover:bg-[#1B2723] transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>تصفير</span>
            </button>
          </div>

          {/* Persistent Stats Strip */}
          <div className="w-full grid grid-cols-2 gap-4 pt-4 border-t border-[#E4E0D8] dark:border-[#1E2B26]">
            <div className="p-3 rounded-xl bg-[#F8F7F4] dark:bg-[#0B1210]">
              <div className="text-xs text-[#5C6660] dark:text-[#98A69E]">الدورات المكتملة</div>
              <div className="text-2xl font-bold tabular-nums text-[#141A17] dark:text-[#ECF1EE] mt-0.5">
                {rounds}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#F8F7F4] dark:bg-[#0B1210]">
              <div className="text-xs text-[#5C6660] dark:text-[#98A69E]">إجمالي التسبيحات</div>
              <div className="text-2xl font-bold tabular-nums text-[#0D6E48] dark:text-[#4BC298] mt-0.5">
                {totalLifetime}
              </div>
            </div>
          </div>
        </section>

        {/* Presets & Custom Dhikr Selector */}
        <aside className="lg:col-span-5 rounded-2xl border border-[#E4E0D8] dark:border-[#1E2B26] bg-white dark:bg-[#131C19] p-6 space-y-5">
          <h3 className="text-base font-bold text-[#141A17] dark:text-[#ECF1EE]">
            اختر صيغة التسبيح
          </h3>

          <div className="space-y-2.5">
            {TASBIH_PRESETS.map((preset) => {
              const isSelected = !isCustomMode && selectedPresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset.id, preset.defaultTarget)}
                  className={`w-full min-h-[56px] p-3.5 rounded-xl border text-right flex items-center justify-between gap-3 transition-colors ${
                    isSelected
                      ? 'border-[#0D6E48] bg-[#0D6E48]/10 dark:bg-[#0D6E48]/20'
                      : 'border-[#E4E0D8] dark:border-[#1E2B26] hover:bg-[#F8F7F4] dark:hover:bg-[#1B2723]'
                  }`}
                >
                  <div>
                    <div className="font-quran text-xl font-bold text-[#141A17] dark:text-[#ECF1EE]">
                      {preset.phrase}
                    </div>
                    <div className="text-xs text-[#5C6660] dark:text-[#98A69E]">
                      {preset.virtue}
                    </div>
                  </div>
                  <span className="text-xs font-bold tabular-nums text-[#0D6E48] dark:text-[#4BC298] shrink-0">
                    {preset.defaultTarget}×
                  </span>
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-[#E4E0D8] dark:border-[#1E2B26] space-y-3">
            <label
              htmlFor="custom-dhikr"
              className="block text-sm font-medium text-[#141A17] dark:text-[#ECF1EE]"
            >
              أو أضف ذكراً مخصصاً
            </label>
            <div className="flex gap-2">
              <input
                id="custom-dhikr"
                type="text"
                value={customPhrase}
                onChange={(e) => setCustomPhrase(e.target.value)}
                placeholder="مثال: لا حول ولا قوة إلا بالله"
                className="flex-1 min-h-[44px] px-3 py-2 rounded-xl border border-[#E4E0D8] dark:border-[#1E2B26] bg-[#F8F7F4] dark:bg-[#0B1210] text-sm focus:outline-none focus:ring-2 focus:ring-[#0E5A43]"
              />
              <button
                type="button"
                onClick={() => {
                  if (customPhrase.trim()) {
                    setIsCustomMode(true);
                    setCount(0);
                  }
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0E5A43] text-white text-sm font-medium inline-flex items-center gap-1.5 hover:bg-[#0B4835] transition-colors shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>تفعيل</span>
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
