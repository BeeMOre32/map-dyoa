const KST = 'Asia/Seoul';

export type NewYearSeason = {
  year: number;
  eve: boolean;
};

function kstParts(now: Date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: KST,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? '0');
  return { year: get('year'), month: get('month'), day: get('day') };
}

/** 12월 31일부터 1월 3일까지(KST)만 신년 연출을 켭니다. */
export function getNewYearSeason(now = new Date()): NewYearSeason | null {
  const { year, month, day } = kstParts(now);
  if (month === 12 && day === 31) return { year: year + 1, eve: true };
  if (month === 1 && day <= 3) return { year, eve: false };
  return null;
}

export function newYearDismissKey(year: number) {
  return `new-year-effect:${year}`;
}
