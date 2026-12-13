import { useState } from 'react';
import { Check, ChevronRight, Copy, Landmark, Smartphone, Droplets } from 'lucide-react';
import { BRAVO_BANK_DONATION } from '../data/islamicData';

interface DonationsSectionProps {
  onBack?: () => void;
}

export default function DonationsSection({ onBack }: DonationsSectionProps) {
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [copiedGuide, setCopiedGuide] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText(BRAVO_BANK_DONATION.accountNumber);
      setCopiedAccount(true);
      setTimeout(() => setCopiedAccount(false), 2500);
    } catch {
      // ignore
    }
  };

  const handleCopyFullGuide = async () => {
    const summary = [
      'التبرع لبوابة الجنة السودانية — بنك برافو',
      `رقم الحساب: ${BRAVO_BANK_DONATION.accountNumber}`,
      'طريقة التحويل من تطبيق بنكك:',
      '1. تفتح تطبيق بنكك',
      '2. تدوس دفع فواتير',
      '3. تدوس مزيد',
      `4. تختار بنك برافو وتدخل رقم الحساب: ${BRAVO_BANK_DONATION.accountNumber}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      setCopiedGuide(true);
      setTimeout(() => setCopiedGuide(false), 2500);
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
              التبرعات عبر بنك برافو
            </h2>
            <p className="text-sm text-[#5C6660] dark:text-[#98A69E]">
              رقم الحساب المباشر وخطوات التحويل الميسرة من تطبيق بنكك
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopyFullGuide}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E4E0D8] dark:border-[#1E2B26] bg-white dark:bg-[#131C19] text-sm font-medium inline-flex items-center gap-2 hover:bg-[#F1EFEA] dark:hover:bg-[#1B2723] transition-colors whitespace-nowrap shrink-0"
        >
          {copiedGuide ? (
            <>
              <Check className="w-4 h-4 text-[#0D6E48] dark:text-[#4BC298]" />
              <span>تم نسخ بيانات التحويل</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              <span>نسخ جميع بيانات التحويل</span>
            </>
          )}
        </button>
      </div>

      {/* Primary Account & Image Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Account Highlight Card */}
        <section className="lg:col-span-7 rounded-2xl border border-[#0D6E48]/30 bg-[#0D6E48] text-white p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-white/80">
              <Landmark className="w-4 h-4" />
              <span>الحساب الرسمي المعتمد</span>
              <span aria-hidden="true">·</span>
              <span>{BRAVO_BANK_DONATION.bankName}</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold leading-snug">
              ساهم بصدقتك الجارية في الخير وإغاثة المحتاجين
            </h3>
            <p className="text-sm text-white/85 leading-relaxed">
              قال رسول الله ﷺ: «مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ». يمكنك التحويل مباشرة عبر {BRAVO_BANK_DONATION.bankName} أو من خلال {BRAVO_BANK_DONATION.transferApp}.
            </p>
          </div>

          <div className="rounded-xl bg-white/10 backdrop-blur-sm border border-white/15 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs text-white/80">رقم حساب بنك برافو</div>
              <div
                className="text-3xl sm:text-4xl font-bold tracking-wider tabular-nums mt-1"
                dir="ltr"
              >
                {BRAVO_BANK_DONATION.accountNumber}
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyAccount}
              className="min-h-[48px] px-5 py-3 rounded-xl bg-white text-[#0D6E48] font-bold text-sm inline-flex items-center justify-center gap-2 hover:bg-[#F8F7F4] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
            >
              {copiedAccount ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>تم نسخ الرقم {BRAVO_BANK_DONATION.accountNumber}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>نسخ رقم الحساب</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* Cultural Charity Image Card */}
        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-[#E4E0D8] dark:border-[#1E2B26] bg-white dark:bg-[#131C19] relative min-h-[260px]">
          {!imgError ? (
            <img
              src="/src/assets/images/sudan_charity_water_1797075159769.jpg"
              alt="سقيا الماء والعمل الخيري في السودان"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover lg:h-full"
            />
          ) : (
            <div className="w-full h-full min-h-[260px] bg-gradient-to-br from-[#0D6E48]/15 to-[#B68D40]/15 flex flex-col items-center justify-center p-6 text-center gap-3">
              <Droplets className="w-10 h-10 text-[#0D6E48] dark:text-[#4BC298]" />
              <div className="font-bold text-lg text-[#141A17] dark:text-[#ECF1EE]">
                سقيا الماء وإطعام الطعام
              </div>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-6 text-white">
            <div className="text-xs text-white/80">أفضل الصدقات</div>
            <div className="text-lg font-bold mt-1">
              سقيا الماء وإعانة الأسر المتعففة في السودان
            </div>
          </div>
        </div>
      </div>

      {/* Step-by-Step Bankak Transfer Guide */}
      <section className="rounded-2xl border border-[#E4E0D8] dark:border-[#1E2B26] bg-white dark:bg-[#131C19] p-6 sm:p-8 space-y-6">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0D6E48] dark:text-[#4BC298]">
              <Smartphone className="w-4 h-4" />
              <span>دليل التحويل من تطبيق بنكك</span>
            </div>
            <h3 className="text-xl font-bold text-[#141A17] dark:text-[#ECF1EE]">
              طريقة التحويل من تطبيق بنكك إلى بنك برافو
            </h3>
          </div>
          <div className="text-sm font-bold tabular-nums text-[#0D6E48] dark:text-[#4BC298]">
            رقم الحساب: {BRAVO_BANK_DONATION.accountNumber}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BRAVO_BANK_DONATION.steps.map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-[#E4E0D8] dark:border-[#1E2B26] bg-[#F8F7F4] dark:bg-[#0B1210] p-5 space-y-3"
            >
              <div className="w-9 h-9 rounded-lg bg-[#0D6E48] text-white font-bold text-sm tabular-nums flex items-center justify-center">
                {item.step}
              </div>
              <h4 className="font-bold text-base text-[#141A17] dark:text-[#ECF1EE]">
                {item.title}
              </h4>
              <p className="text-sm text-[#5C6660] dark:text-[#98A69E] leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Charitable Avenues */}
      <section className="space-y-4">
        <h3 className="text-lg font-bold text-[#141A17] dark:text-[#ECF1EE]">
          مصارف التبرع والصدقة
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BRAVO_BANK_DONATION.avenues.map((avenue) => (
            <div
              key={avenue.title}
              className="rounded-2xl border border-[#E4E0D8] dark:border-[#1E2B26] bg-white dark:bg-[#131C19] p-5 space-y-2"
            >
              <h4 className="font-bold text-base text-[#0D6E48] dark:text-[#4BC298]">
                {avenue.title}
              </h4>
              <p className="text-sm text-[#5C6660] dark:text-[#98A69E] leading-relaxed">
                {avenue.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
