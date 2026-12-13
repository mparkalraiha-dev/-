export interface DualDateInfo {
  gregorianDate: Date;
  gYear: number;
  gMonth: number; // 1-12
  gDay: number;
  gMonthName: string;
  weekdayName: string;
  weekdayIndex: number; // 0 = Sunday .. 6 = Saturday
  hYear: number;
  hMonth: number; // 1-12
  hDay: number;
  hMonthName: string;
  isToday: boolean;
  isFriday: boolean;
  isWhiteDay: boolean; // 13, 14, 15 Hijri
  isMonOrThu: boolean;
  occasion: string | null;
}

export const HIJRI_MONTHS_AR = [
  'محرم',
  'صفر',
  'ربيع الأول',
  'ربيع الآخر',
  'جمادى الأولى',
  'جمادى الآخرة',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذو القعدة',
  'ذو الحجة',
];

export const GREGORIAN_MONTHS_AR = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

// Week starts Saturday in Sudan & most Arab countries
export const WEEKDAYS_SAT_START = [
  'السبت',
  'الأحد',
  'الإثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
];

const hijriPartsFormatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
});

const arabicWeekdayFormatter = new Intl.DateTimeFormat('ar-SD', {
  weekday: 'long',
});

export function getHijriParts(date: Date): { hYear: number; hMonth: number; hDay: number } {
  const parts = hijriPartsFormatter.formatToParts(date);
  let hYear = 1448;
  let hMonth = 1;
  let hDay = 1;

  for (const part of parts) {
    if (part.type === 'year') {
      hYear = parseInt(part.value.replace(/[^\d]/g, ''), 10) || hYear;
    } else if (part.type === 'month') {
      hMonth = parseInt(part.value.replace(/[^\d]/g, ''), 10) || hMonth;
    } else if (part.type === 'day') {
      hDay = parseInt(part.value.replace(/[^\d]/g, ''), 10) || hDay;
    }
  }

  return { hYear, hMonth, hDay };
}

export function getIslamicOccasion(hMonth: number, hDay: number): string | null {
  if (hMonth === 1 && hDay === 1) return 'رأس السنة الهجرية';
  if (hMonth === 1 && hDay === 9) return 'تاسوعاء';
  if (hMonth === 1 && hDay === 10) return 'يوم عاشوراء';
  if (hMonth === 3 && hDay === 12) return 'ذكرى المولد النبوي الشريف';
  if (hMonth === 7 && hDay === 27) return 'ليلة الإسراء والمعراج';
  if (hMonth === 8 && hDay === 15) return 'ليلة النصف من شعبان';
  if (hMonth === 9 && hDay === 1) return 'غرة شهر رمضان المبارك';
  if (hMonth === 9 && hDay >= 21 && hDay % 2 === 1) return 'من العشر الأواخر (ليلة وترية)';
  if (hMonth === 9 && hDay === 27) return 'ليلة السابع والعشرين من رمضان';
  if (hMonth === 10 && hDay === 1) return 'عيد الفطر المبارك';
  if (hMonth === 12 && hDay >= 1 && hDay <= 8) return 'من عشر ذي الحجة المباركة';
  if (hMonth === 12 && hDay === 9) return 'يوم عرفة المبارك';
  if (hMonth === 12 && hDay === 10) return 'عيد الأضحى المبارك';
  if (hMonth === 12 && hDay >= 11 && hDay <= 13) return 'أيام التشريق';
  return null;
}

export function isSameGregorianDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function getDualDateInfo(date: Date, todayRef: Date = new Date()): DualDateInfo {
  const normalized = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0);
  const { hYear, hMonth, hDay } = getHijriParts(normalized);
  const weekdayIndex = normalized.getDay();

  return {
    gregorianDate: normalized,
    gYear: normalized.getFullYear(),
    gMonth: normalized.getMonth() + 1,
    gDay: normalized.getDate(),
    gMonthName: GREGORIAN_MONTHS_AR[normalized.getMonth()] || '',
    weekdayName: arabicWeekdayFormatter.format(normalized),
    weekdayIndex,
    hYear,
    hMonth,
    hDay,
    hMonthName: HIJRI_MONTHS_AR[hMonth - 1] || '',
    isToday: isSameGregorianDay(normalized, todayRef),
    isFriday: weekdayIndex === 5,
    isWhiteDay: hDay === 13 || hDay === 14 || hDay === 15,
    isMonOrThu: weekdayIndex === 1 || weekdayIndex === 4,
    occasion: getIslamicOccasion(hMonth, hDay),
  };
}

// Convert JS getDay() (0=Sun..6=Sat) to Saturday-start column index (0=Sat..6=Fri)
export function getSatStartColumn(date: Date): number {
  return (date.getDay() + 1) % 7;
}

export function buildGregorianMonthDays(
  gYear: number,
  gMonth: number, // 1-12
  todayRef: Date = new Date()
): { leadingEmpty: number; days: DualDateInfo[] } {
  const firstDay = new Date(gYear, gMonth - 1, 1, 12, 0, 0);
  const leadingEmpty = getSatStartColumn(firstDay);
  const totalDays = new Date(gYear, gMonth, 0).getDate();
  const days: DualDateInfo[] = [];

  for (let d = 1; d <= totalDays; d++) {
    days.push(getDualDateInfo(new Date(gYear, gMonth - 1, d, 12, 0, 0), todayRef));
  }

  return { leadingEmpty, days };
}

export function findGregorianForHijri(hYear: number, hMonth: number, hDay: number): Date | null {
  // Approximate Gregorian date for a Hijri date:
  // Hijri epoch ~ 622-07-16, Hijri year ~ 354.367 days
  const approxDaysSinceEpoch = Math.round((hYear - 1) * 354.36667 + (hMonth - 1) * 29.53059 + hDay - 1);
  const hijriEpoch = new Date(622, 6, 19, 12, 0, 0);
  const est = new Date(hijriEpoch.getTime() + approxDaysSinceEpoch * 86400000);

  // Search +/- 40 days around estimate for exact match
  for (let offset = -40; offset <= 40; offset++) {
    const candidate = new Date(est.getFullYear(), est.getMonth(), est.getDate() + offset, 12, 0, 0);
    const parts = getHijriParts(candidate);
    if (parts.hYear === hYear && parts.hMonth === hMonth && parts.hDay === hDay) {
      return candidate;
    }
  }
  return null;
}

export function buildHijriMonthDays(
  hYear: number,
  hMonth: number, // 1-12
  todayRef: Date = new Date()
): { leadingEmpty: number; days: DualDateInfo[] } {
  const firstGregorian = findGregorianForHijri(hYear, hMonth, 1);
  if (!firstGregorian) {
    return buildGregorianMonthDays(todayRef.getFullYear(), todayRef.getMonth() + 1, todayRef);
  }

  const leadingEmpty = getSatStartColumn(firstGregorian);
  const days: DualDateInfo[] = [];

  for (let i = 0; i < 31; i++) {
    const d = new Date(
      firstGregorian.getFullYear(),
      firstGregorian.getMonth(),
      firstGregorian.getDate() + i,
      12,
      0,
      0
    );
    const info = getDualDateInfo(d, todayRef);
    if (info.hYear === hYear && info.hMonth === hMonth) {
      days.push(info);
    } else if (i > 0) {
      break;
    }
  }

  return { leadingEmpty, days };
}
