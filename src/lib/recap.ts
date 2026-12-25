import type { FlattenedSchedule } from '@/lib/schedule-formatters';
import type { ClipWithParticipants } from '@/types/entities';

export const RECAP_YEAR = 2026;
export const recapStart = Date.parse(`${RECAP_YEAR}-01-01T00:00:00+09:00`);
export const recapEnd = Date.parse(`${RECAP_YEAR + 1}-01-01T00:00:00+09:00`) - 1;

type Schedule = Pick<FlattenedSchedule, 'startTime' | 'title' | 'game' | 'isNaeJeon' | 'isGuerrilla'> & {
  participants: Pick<FlattenedSchedule['participants'][number], 'id' | 'name' | 'profileImg' | 'isGuest' | 'nation'>[];
};
type Clip = Pick<ClipWithParticipants, 'id' | 'title' | 'url' | 'createdAt' | 'recommends'>;
type Score = { name: string; count: number; avatar?: string | null };

function record(map: Map<string, Score>, id: string, name: string, avatar?: string | null) {
  const row = map.get(id);
  if (row) row.count++;
  else map.set(id, { name, count: 1, avatar });
}

function podium(map: Map<string, Score>) {
  const rows = [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'ko'));
  return rows.slice(0, 3).map((row) => ({
    ...row,
    rank: rows.findIndex((other) => other.count === row.count) + 1,
  }));
}

export function scheduleRecap(rows: Schedule[], until: number) {
  const members = new Map<string, Score>();
  const guests = new Set<string>();
  const games = new Map<string, Score>();
  const nations = new Map<string, Score>();
  const days = new Map<string, string[]>();
  const months = Array<number>(12).fill(0);
  let battles = 0;
  let surprise = 0;
  let dawn = 0;
  let together = 0;

  for (const row of rows) {
    const time = new Date(row.startTime).getTime();
    if (!(time >= recapStart && time <= Math.min(until, recapEnd))) continue;
    // 서버의 로컬 시간대와 무관하게 한국 날짜와 시각을 함께 계산한다.
    const kst = new Date(time + 9 * 3600_000);
    const day = kst.toISOString().slice(0, 10);
    const titles = days.get(day) ?? [];
    titles.push(row.title);
    days.set(day, titles);
    months[kst.getUTCMonth()]++;
    if (kst.getUTCHours() < 6) dawn++;
    if (row.isGuerrilla) surprise++;
    if (row.isNaeJeon) battles++;
    if (row.game) record(games, row.game.id, row.game.title);

    let memberCount = 0;
    for (const person of row.participants) {
      const nation = person.nation?.trim();
      if (row.isNaeJeon && nation) record(nations, nation, nation);
      if (person.isGuest) guests.add(person.id);
      else {
        memberCount++;
        record(members, person.id, person.name, person.profileImg);
      }
    }
    if (memberCount >= 2) together++;
  }

  const [peak] = [...days].sort(([a, x], [b, y]) => y.length - x.length || a.localeCompare(b));
  return {
    total: months.reduce((sum, count) => sum + count, 0),
    days: days.size, months, together, battles, surprise, dawn,
    peak: peak ? { date: peak[0], count: peak[1].length, titles: peak[1].slice(0, 3) } : null,
    members: members.size, guests: guests.size, games: games.size,
    topMembers: podium(members), topGames: podium(games), topNations: podium(nations),
  };
}

// 사이트가 올해 보관한 기록이므로 원본 방송일이 아니라 등록일 기준.
export async function clipRecap(
  loadPage: (page: number) => Promise<{ clips: Clip[]; totalPages: number }>,
  until: number,
) {
  const seen = new Set<string>();
  let votes = 0;
  let favorite: { title: string; url: string; votes: number } | null = null;
  const ranked: { title: string; url: string; votes: number }[] = [];
  let tied = 0;
  let pages = 1;
  for (let page = 1; page <= pages; page++) {
    const result = await loadPage(page);
    if (page === 1) pages = result.totalPages;
    // 최신 등록순. 이전 연도에 진입하면 나머지 페이지는 조회하지 않는다.
    for (const clip of result.clips) {
      const time = new Date(clip.createdAt).getTime();
      if (time < recapStart) {
        pages = page;
        break;
      }
      if (!(time <= Math.min(until, recapEnd)) || seen.has(clip.id)) continue;
      seen.add(clip.id);
      const count = clip.recommends ?? 0;
      votes += count;
      if (!count) continue;
      ranked.push({ title: clip.title, url: clip.url, votes: count });
      if (count > (favorite?.votes ?? 0)) {
        favorite = { title: clip.title, url: clip.url, votes: count };
        tied = 1;
      } else if (count === favorite?.votes) tied++;
    }
  }
  return {
    total: seen.size,
    votes,
    favorite: favorite
      ? { ...favorite, source: 'year' as 'year' | 'week' }
      : null,
    top: ranked.sort((a, b) => b.votes - a.votes || a.title.localeCompare(b.title, 'ko')).slice(0, 3),
    tied,
  };
}

export type RecapData = {
  schedules: ReturnType<typeof scheduleRecap> | null;
  clips: Awaited<ReturnType<typeof clipRecap>> | null;
};
