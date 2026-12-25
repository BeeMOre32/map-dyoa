import { unstable_cache } from 'next/cache';
import { getClipsPaginated, getSchedulesByDateRange } from '@/lib/data-fetching';
import { clipRecap, recapEnd, recapStart, RECAP_YEAR, scheduleRecap } from '@/lib/recap';
import { buildPageMetadata } from '@/lib/site';
import RecapStory from './RecapStory';

export const metadata = buildPageMetadata({
  title: `${RECAP_YEAR} 지도동 리캡`,
  description: '올해의 방송 일정부터 여러분이 추천한 명장면까지, 지도동의 한 해를 다시 펼쳐 보세요.',
  path: '/recap',
});

const cacheKey = [String(RECAP_YEAR), process.env.MAP_DYOA_SERVER_URL ?? 'local'];

const getScheduleSummary = unstable_cache(
  async () => {
    const until = Math.min(Date.now(), recapEnd);
    const rows = await getSchedulesByDateRange(new Date(recapStart), new Date(until));
    return scheduleRecap(rows, until);
  },
  ['recap-schedules', ...cacheKey],
  { revalidate: 600, tags: ['calendar'] },
);

const getClipSummary = unstable_cache(
  async () => clipRecap(
    (page) => getClipsPaginated({ page, pageSize: 100, sort: 'newest' }),
    Date.now(),
  ),
  ['recap-clips', ...cacheKey],
  { revalidate: 600, tags: ['clips'] },
);

export default async function RecapPage() {
  const [schedules, clips] = await Promise.all([
    getScheduleSummary().catch((error) => {
      console.error('[recap] schedules', error);
      return null;
    }),
    getClipSummary().catch((error) => {
      console.error('[recap] clips', error);
      return null;
    }),
  ]);
  return <RecapStory schedules={schedules} clips={clips} />;
}
