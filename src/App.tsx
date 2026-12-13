import { useEffect, useState } from 'react';
import { CalendarDays, Home } from 'lucide-react';
import HomeHub, { HomeSubView } from './components/HomeHub';
import CalendarSection from './components/CalendarSection';

type MainTab = 'home' | 'calendar';

const THEME_KEY = 'sudan_jannah_theme';

export default function App() {
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [homeSubView, setHomeSubView] = useState<HomeSubView>('overview');
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  const navigateHomeSection = (subView: HomeSubView) => {
    setActiveTab('home');
    setHomeSubView(subView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateCalendar = () => {
    setActiveTab('calendar');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F7F4] text-[#0D2118] dark:bg-[#07140F] dark:text-[#ECF5F0] pb-20 md:pb-0">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-[#0D6E48] text-white border-b border-[#095336] dark:bg-[#0A4A31] dark:border-[#19382C]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateHomeSection('overview')}
            className="text-lg sm:text-xl font-bold text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            بوابة الجنة السودانية
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-white/85">
            <button
              type="button"
              onClick={() => navigateHomeSection('overview')}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'home' && homeSubView === 'overview'
                  ? 'border-white text-white font-bold'
                  : 'border-transparent hover:text-white'
              }`}
            >
              الصفحة الرئيسية
            </button>
            <button
              type="button"
              onClick={() => navigateHomeSection('quran')}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'home' && homeSubView === 'quran'
                  ? 'border-white text-white font-bold'
                  : 'border-transparent hover:text-white'
              }`}
            >
              القرآن الكريم
            </button>
            <button
              type="button"
              onClick={() => navigateHomeSection('ai')}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'home' && homeSubView === 'ai'
                  ? 'border-white text-white font-bold'
                  : 'border-transparent hover:text-white'
              }`}
            >
              المساعد الذكي
            </button>
            <button
              type="button"
              onClick={() => navigateHomeSection('tasbih')}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'home' && homeSubView === 'tasbih'
                  ? 'border-white text-white font-bold'
                  : 'border-transparent hover:text-white'
              }`}
            >
              السبحة
            </button>
            <button
              type="button"
              onClick={navigateCalendar}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'calendar'
                  ? 'border-white text-white font-bold'
                  : 'border-transparent hover:text-white'
              }`}
            >
              التقويم الهجري والميلادي
            </button>
          </nav>

          {/* Zone 3: Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => navigateHomeSection('donations')}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-white hover:bg-[#E7F2EC] text-[#0D6E48] text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              تبرع ببنك برافو
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Two-Tab Switcher Bar */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div
            role="tablist"
            aria-label="أقسام التطبيق الرئيسية"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#E1EFE7] dark:bg-[#0D1F18] border border-[#CFE0D6] dark:border-[#19382C]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'home'}
              onClick={() => setActiveTab('home')}
              className={`min-h-[44px] px-4 sm:px-5 py-2 rounded-lg text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
                activeTab === 'home'
                  ? 'bg-[#0D6E48] text-white shadow-sm'
                  : 'text-[#496356] dark:text-[#9AC0AC] hover:text-[#0D2118] dark:hover:text-[#ECF5F0]'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>الصفحة الرئيسية</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'calendar'}
              onClick={navigateCalendar}
              className={`min-h-[44px] px-4 sm:px-5 py-2 rounded-lg text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
                activeTab === 'calendar'
                  ? 'bg-[#0D6E48] text-white shadow-sm'
                  : 'text-[#496356] dark:text-[#9AC0AC] hover:text-[#0D2118] dark:hover:text-[#ECF5F0]'
              }`}
            >
              <CalendarDays className="w-4 h-4" />
              <span>التقويم الهجري والميلادي</span>
            </button>
          </div>

          {activeTab === 'home' && homeSubView !== 'overview' && (
            <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1">
              {(
                [
                  { id: 'overview', label: 'الكل' },
                  { id: 'ai', label: 'المساعد الذكي' },
                  { id: 'quran', label: 'القرآن' },
                  { id: 'hadith', label: 'الأحاديث' },
                  { id: 'adhkar', label: 'الأذكار' },
                  { id: 'tasbih', label: 'السبحة' },
                  { id: 'donations', label: 'التبرعات' },
                ] as Array<{ id: HomeSubView; label: string }>
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setHomeSubView(item.id)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    homeSubView === item.id
                      ? 'bg-[#0D6E48] text-white'
                      : 'bg-white dark:bg-[#0D1F18] border border-[#CFE0D6] dark:border-[#19382C] text-[#496356] dark:text-[#9AC0AC]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {activeTab === 'home' ? (
          <HomeHub
            subView={homeSubView}
            onSelectSubView={setHomeSubView}
            onOpenCalendar={navigateCalendar}
            isDark={isDark}
            onToggleTheme={() => setIsDark((d) => !d)}
          />
        ) : (
          <CalendarSection />
        )}
      </main>

      {/* Clean Footer */}
      <footer className="hidden md:block border-t border-[#CFE0D6] dark:border-[#19382C] py-6 mt-8 bg-[#E7F2EC]/60 dark:bg-[#0A1913]">
        <div className="max-w-6xl mx-auto px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#496356] dark:text-[#9AC0AC]">
          <span>بوابة الجنة السودانية · صدقة جارية وذكر وتقويم ومساعد ذكي</span>
          <span className="tabular-nums font-medium text-[#0D6E48] dark:text-[#34C78D]">
            حساب التبرعات عبر بنك برافو (بنكك): 79666262
          </span>
        </div>
      </footer>

      {/* Mobile Two-Tab Bottom Navigation Bar */}
      <nav
        aria-label="التنقل السفلي"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-[#0D6E48] text-white border-t border-[#095336] grid grid-cols-2"
      >
        <button
          type="button"
          onClick={() => navigateHomeSection('overview')}
          className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-xs font-bold transition-colors ${
            activeTab === 'home'
              ? 'bg-[#095336] text-white'
              : 'text-white/75'
          }`}
        >
          <Home className="w-5 h-5" />
          <span>الصفحة الرئيسية</span>
        </button>

        <button
          type="button"
          onClick={navigateCalendar}
          className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-xs font-bold transition-colors ${
            activeTab === 'calendar'
              ? 'bg-[#095336] text-white'
              : 'text-white/75'
          }`}
        >
          <CalendarDays className="w-5 h-5" />
          <span>التقويم الهجري والميلادي</span>
        </button>
      </nav>
    </div>
  );
}
