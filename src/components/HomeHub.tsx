import { useMemo, useState } from 'react';
import {
  BookOpen,
  ScrollText,
  Sparkles,
  CircleDot,
  Landmark,
  ArrowLeft,
  Copy,
  Check,
  Sun,
  Moon,
  MessageSquare,
} from 'lucide-react';
import { BRAVO_BANK_DONATION, HADITHS } from '../data/islamicData';
import { getDualDateInfo } from '../utils/hijriCalendar';
import QuranSection from './QuranSection';
import HadithSection from './HadithSection';
import AdhkarSection from './AdhkarSection';
import TasbihSection from './TasbihSection';
import DonationsSection from './DonationsSection';
import AiAssistantSection from './AiAssistantSection';

export type HomeSubView =
  | 'overview'
  | 'quran'
  | 'hadith'
  | 'adhkar'
  | 'tasbih'
  | 'donations'
  | 'ai';

interface HomeHubProps {
  subView: HomeSubView;
  onSelectSubView: (view: HomeSubView) => void;
  onOpenCalendar: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export default function HomeHub({
  subView,
  onSelectSubView,
  onOpenCalendar,
  isDark,
  onToggleTheme,
}: HomeHubProps) {
  const [heroImgError, setHeroImgError] = useState(false);
  const [copiedAcc, setCopiedAcc] = useState(false);

  const todayInfo = useMemo(() => getDualDateInfo(new Date()), []);
  const dailyHadith = useMemo(() => {
    const idx = todayInfo.gDay % HADITHS.length;
    return HADITHS[idx];
  }, [todayInfo.gDay]);

  const handleQuickCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText(BRAVO_BANK_DONATION.accountNumber);
      setCopiedAcc(true);
      setTimeout(() => setCopiedAcc(false), 2000);
    } catch {
      // ignore
    }
  };

  if (subView === 'quran') {
    return <QuranSection onBack={() => onSelectSubView('overview')} />;
  }
  if (subView === 'hadith') {
    return <HadithSection onBack={() => onSelectSubView('overview')} />;
  }
  if (subView === 'adhkar') {
    return <AdhkarSection onBack={() => onSelectSubView('overview')} />;
  }
  if (subView === 'tasbih') {
    return <TasbihSection onBack={() => onSelectSubView('overview')} />;
  }
  if (subView === 'donations') {
    return <DonationsSection onBack={() => onSelectSubView('overview')} />;
  }
  if (subView === 'ai') {
    return <AiAssistantSection onBack={() => onSelectSubView('overview')} />;
  }

  const sections: Array<{
    id: HomeSubView;
    title: string;
    subtitle: string;
    meta: string;
    icon: typeof BookOpen;
    featured?: boolean;
  }> = [
    {
      id: 'ai',
      title: 'المساعد الإسلامي الذكي',
      subtitle: 'اسأل بالذكاء الاصطناعي عن معاني الآيات والأحاديث والأذكار والزكاة.',
      meta: 'إجابات فورية ميسرة',
      icon: MessageSquare,
      featured: true,
    },
    {
      id: 'quran',
      title: 'القرآن الكريم',
      subtitle: 'تلاوة السور الكريمة مع تكبير الخط وحفظ علامة القراءة.',
      meta: '١١٤ سورة · خط واضح',
      icon: BookOpen,
    },
    {
      id: 'hadith',
      title: 'الأحاديث النبوية',
      subtitle: 'أحاديث صحيحة في الإيمان والأخلاق والصدقة مع الفوائد.',
      meta: 'صحيح البخاري ومسلم',
      icon: ScrollText,
    },
    {
      id: 'adhkar',
      title: 'الأذكار والأدعية',
      subtitle: 'أذكار الصباح والمساء وبعد الصلاة وأدعية للسودان والأمة.',
      meta: 'عداد تكرار تفاعلي',
      icon: Sparkles,
    },
    {
      id: 'tasbih',
      title: 'السبحة الإلكترونية',
      subtitle: 'مسبحة رقمية مريحة لليد مع حفظ مجموع التسبيحات اليومي.',
      meta: '٣٣ / ٩٩ / ١٠٠ / مفتوح',
      icon: CircleDot,
    },
    {
      id: 'donations',
      title: 'التبرعات ببنك برافو',
      subtitle: 'رقم الحساب 79666262 وخطوات التحويل المباشر من تطبيق بنكك.',
      meta: 'حساب 79666262 · بنكك',
      icon: Landmark,
      featured: true,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Utility Strip: Today's Date + Theme Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[#496356] dark:text-[#9AC0AC]">
        <button
          type="button"
          onClick={onOpenCalendar}
          className="inline-flex flex-wrap items-center gap-2 hover:text-[#0D6E48] dark:hover:text-[#34C78D] transition-colors text-right"
        >
          <span className="font-bold text-[#0D2118] dark:text-[#ECF5F0]">
            {todayInfo.weekdayName}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {todayInfo.hDay} {todayInfo.hMonthName} {todayInfo.hYear} هـ
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {todayInfo.gDay} {todayInfo.gMonthName} {todayInfo.gYear} م
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#CFE0D6] dark:border-[#19382C] bg-white dark:bg-[#0D1F18] text-xs font-medium inline-flex items-center gap-2 hover:bg-[#E7F2EC] dark:hover:bg-[#142D23] transition-colors whitespace-nowrap shrink-0"
          aria-label={isDark ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الليلي'}
        >
          {isDark ? (
            <>
              <Sun className="w-4 h-4 text-[#B68D40]" />
              <span>الوضع النهاري</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-[#0D6E48]" />
              <span>الوضع الليلي</span>
            </>
          )}
        </button>
      </div>

      {/* Hero Split in Rich Islamic Green */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 rounded-2xl border border-[#0D6E48]/30 bg-[#0D6E48] text-white p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="text-xs font-semibold text-[#B9F0D6]">
              الخانة الرئيسية · رفيق المسلم اليومي في السودان
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold leading-tight [text-wrap:balance]">
              بوابة الجنة السودانية للذكر والتلاوة والعطاء
            </h1>
            <p className="text-base text-white/90 leading-relaxed">
              تطبيق يجمع القرآن الكريم، الأحاديث النبوية، الأذكار والأدعية، السبحة الإلكترونية، المساعد الإسلامي بالذكاء الاصطناعي، والتبرعات عبر بنك برافو وتطبيق بنكك في واجهة خضراء مريحة.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectSubView('ai')}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-white text-[#0D6E48] hover:bg-[#E7F2EC] font-bold text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <span>اسأل المساعد الذكي</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onSelectSubView('donations')}
              className="min-h-[48px] px-5 py-3 rounded-xl border border-white/30 bg-white/10 hover:bg-white/20 text-white font-medium text-sm transition-colors whitespace-nowrap"
            >
              التبرعات · بنك برافو
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#CFE0D6] dark:border-[#19382C] bg-white dark:bg-[#0D1F18] relative min-h-[260px]">
          {!heroImgError ? (
            <img
              src="/src/assets/images/sudan_mosque_hero_1797075160706.jpg"
              alt="فناء مسجد سوداني مطل على النيل وقت الغروب"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="w-full h-full object-cover lg:h-full"
            />
          ) : (
            <div className="w-full h-full min-h-[260px] bg-gradient-to-br from-[#0D6E48] to-[#073D27] flex items-center justify-center p-8 text-white">
              <p className="font-quran text-3xl text-center">
                ﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾
              </p>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#062619]/90 via-black/30 to-transparent flex flex-col justify-end p-6 text-white">
            <p className="font-quran text-xl sm:text-2xl leading-relaxed">
              ﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾
            </p>
            <span className="text-xs text-white/80 mt-1">سورة الرعد · الآية ٢٨</span>
          </div>
        </div>
      </section>

      {/* Six Core Sections Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-[#0D2118] dark:text-[#ECF5F0]">
            أقسام الصفحة الرئيسية
          </h2>
          <button
            type="button"
            onClick={onOpenCalendar}
            className="text-sm font-bold text-[#0D6E48] dark:text-[#34C78D] hover:underline whitespace-nowrap"
          >
            الانتقال إلى التقويم الهجري والميلادي ←
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {sections.map((sec) => {
            const Icon = sec.icon;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => onSelectSubView(sec.id)}
                className={`rounded-2xl border p-6 text-right flex flex-col justify-between gap-5 transition-colors cursor-pointer group ${
                  sec.featured
                    ? 'border-[#0D6E48]/40 bg-[#E7F2EC] dark:bg-[#0F2A1F] hover:bg-[#DCECE3] dark:hover:bg-[#143628]'
                    : 'border-[#CFE0D6] dark:border-[#19382C] bg-white dark:bg-[#0D1F18] hover:border-[#0D6E48]'
                }`}
              >
                <div className="space-y-3 w-full">
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                        sec.featured
                          ? 'bg-[#0D6E48] text-white'
                          : 'bg-[#E7F2EC] dark:bg-[#142D23] text-[#0D6E48] dark:text-[#34C78D]'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs text-[#496356] dark:text-[#9AC0AC] tabular-nums">
                      {sec.meta}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-[#0D2118] dark:text-[#ECF5F0] group-hover:text-[#0D6E48] dark:group-hover:text-[#34C78D] transition-colors">
                    {sec.title}
                  </h3>
                  <p className="text-sm text-[#496356] dark:text-[#9AC0AC] leading-relaxed">
                    {sec.subtitle}
                  </p>
                </div>

                <div className="flex items-center justify-between w-full pt-3 border-t border-[#CFE0D6]/80 dark:border-[#19382C] text-xs font-bold text-[#0D6E48] dark:text-[#34C78D]">
                  <span>فتح القسم</span>
                  <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Quick Bravo Bank & Bankak Preview + Daily Hadith */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 rounded-2xl border border-[#CFE0D6] dark:border-[#19382C] bg-white dark:bg-[#0D1F18] p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#0D6E48] dark:text-[#34C78D]">
              التبرع المباشر · بنك برافو
            </div>
            <h3 className="text-xl font-bold text-[#0D2118] dark:text-[#ECF5F0]">
              التحويل السريع من تطبيق بنكك
            </h3>
            <p className="text-sm text-[#496356] dark:text-[#9AC0AC] leading-relaxed">
              تفتح تطبيق بنكك ← تدوس دفع فواتير ← تدوس مزيد ← تدخل رقم الحساب التالي:
            </p>
          </div>

          <div className="rounded-xl bg-[#F2F7F4] dark:bg-[#07140F] border border-[#CFE0D6] dark:border-[#19382C] p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs text-[#496356] dark:text-[#9AC0AC]">
                رقم الحساب في بنك برافو
              </div>
              <div className="text-2xl font-bold tabular-nums text-[#0D6E48] dark:text-[#34C78D]" dir="ltr">
                {BRAVO_BANK_DONATION.accountNumber}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleQuickCopyAccount}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0D6E48] text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#095336] transition-colors whitespace-nowrap"
              >
                {copiedAcc ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>تم النسخ</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>نسخ الرقم</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => onSelectSubView('donations')}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#CFE0D6] dark:border-[#19382C] text-xs font-medium hover:bg-[#E7F2EC] dark:hover:bg-[#142D23] transition-colors whitespace-nowrap"
              >
                التفاصيل
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl border border-[#CFE0D6] dark:border-[#19382C] bg-white dark:bg-[#0D1F18] p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs text-[#496356] dark:text-[#9AC0AC]">
              <span>حديث اليوم</span>
              <span>{dailyHadith.source}</span>
            </div>
            <h3 className="text-lg font-bold text-[#0D2118] dark:text-[#ECF5F0]">
              {dailyHadith.title}
            </h3>
            <p className="font-quran text-xl leading-[1.95] text-[#0D6E48] dark:text-[#34C78D]">
              «{dailyHadith.text}»
            </p>
          </div>
          <div className="pt-3 border-t border-[#CFE0D6] dark:border-[#19382C] flex items-center justify-between">
            <span className="text-xs text-[#496356] dark:text-[#9AC0AC]">
              عن {dailyHadith.narrator}
            </span>
            <button
              type="button"
              onClick={() => onSelectSubView('hadith')}
              className="text-xs font-bold text-[#0D6E48] dark:text-[#34C78D] hover:underline whitespace-nowrap"
            >
              تصفح جميع الأحاديث ←
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
