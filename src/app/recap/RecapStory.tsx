'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Compass, Download, RotateCcw, Share2 } from 'lucide-react';
import { useToast } from '@/components/Common/Toaster';
import { extractChzzkClipId } from '@/lib/chzzk';
import { RECAP_YEAR, type RecapData } from '@/lib/recap';
import { getShareableSiteUrl } from '@/lib/site';
import { resolveStreamerAvatarSrc } from '@/lib/utils';
import { savePoster } from './poster';
import styles from './recap.module.css';

type Chapter = {
  label: string;
  title: ReactNode;
  text: ReactNode;
  art: ReactNode;
  tone?: 'lime' | 'blue' | 'red';
};

const number = (value: number) => value.toLocaleString('ko-KR');
const pad = (value: number) => String(value).padStart(2, '0');
const globe = <Image className={styles.globe} src="/brand/recap-globe.svg" width={600} height={550} alt="" priority />;

function Rankings({ rows, portraits = false }: {
  rows: NonNullable<RecapData['schedules']>['topMembers'];
  portraits?: boolean;
}) {
  return (
    <ol className={styles.ranks}>
      {rows.map((row) => (
        <li key={row.name}>
          <span>{pad(row.rank)}</span>
          {portraits && (
            <Image
              src={resolveStreamerAvatarSrc({ name: row.name, profileImg: row.avatar })}
              unoptimized width={64} height={64} alt=""
              onError={(event) => { event.currentTarget.src = '/images/default-avatar.svg'; }}
            />
          )}
          <strong>{row.name}</strong>
          <b>{number(row.count)}회</b>
        </li>
      ))}
    </ol>
  );
}

function chapters({ schedules: s, clips: c }: RecapData): Chapter[] {
  const result: Chapter[] = [{
    label: '프롤로그',
    title: <><em>{RECAP_YEAR}</em>지도동 RECAP</>,
    text: <>오늘 누구 방송 있어요?<br />그렇게 열어 본 달력에 한 해가 쌓였어요.</>,
    art: globe,
  }];

  if (s?.total) {
    const max = Math.max(...s.months);
    result.push({
      label: '한 해의 기록',
      title: <>달력에 찍힌<br /><em>{number(s.total)}건</em>의 일정</>,
      text: <>일정이 있던 날은 {s.days}일.<br />멤버 {s.members}명과 게스트 {s.guests}명이 이름을 올렸어요.</>,
      tone: 'lime',
      art: (
        <figure className={styles.chart}>
          <figcaption>월별 방송 일정 <span>단위 : 건</span></figcaption>
          <div>
            {s.months.map((count, index) => (
              <div key={index} aria-label={`${index + 1}월 ${count}건`}>
                <b>{count || ''}</b>
                <i style={{ height: `${count / max * 75}%` }} data-peak={count === max} />
                <span>{index + 1}</span>
              </div>
            ))}
          </div>
        </figure>
      ),
    });
    const peak = s.peak;
    if (peak) {
      const [, month, day] = peak.date.split('-').map(Number);
      result.push({
        label: '가장 바빴던 날',
        title: <>이날은 뭘<br />봐야 했죠?</>,
        text: <>{month}월 {day}일, 하루에만 일정 {peak.count}건.<br />이날의 편성표를 다시 펼쳐 봤어요.</>,
        art: (
          <div className={styles.sheet}>
            <b>{pad(month)} / {pad(day)}</b>
            {peak.titles.map((title, i) => <p key={i}>{title}</p>)}
            <a href={`/calendar/day/${peak.date}`} target="_blank" rel="noopener noreferrer">
              이날 일정 모두 보기 <ArrowUpRight size={18} />
            </a>
          </div>
        ),
      });
    }
    if (s.topMembers.length) result.push({
      label: '올해의 개근상',
      title: <>달력에서 가장<br />자주 본 얼굴</>,
      text: <>가장 많은 일정에 이름을 올린 멤버는 {number(s.topMembers[0].count)}회 등장했어요. 게스트 참여는 뺐어요.</>,
      art: <Rankings rows={s.topMembers} portraits />,
      tone: 'blue',
    });
    if (s.topGames.length) result.push({
      label: '올해의 게임',
      title: <>우리의 무대는<br /><em>{s.games}개의 게임</em></>,
      text: <>게임이 등록된 일정 중 가장 많이 등장한 게임을 모았어요. 여러분의 최애도 있나요?</>,
      art: <Rankings rows={s.topGames} />,
    });
    if (s.battles) result.push({
      label: '지도동 내전',
      title: <>평화는<br />짧았습니다.</>,
      text: <>달력에 기록된 내전만 {number(s.battles)}회.{s.topNations.length > 0 && <><br />참가자들이 가장 많이 선택한 국가는?</>}</>,
      art: s.topNations.length ? <Rankings rows={s.topNations} /> : globe,
      tone: 'red',
    });
    if (s.surprise || s.dawn) result.push({
      label: '방송 알림',
      title: <>잠깐, 지금<br />방송 켰다고요?</>,
      text: <>자정부터 아침 6시 전까지 시작한 일정은 {number(s.dawn)}건. 다들 잠은 좀 주무셨나요?</>,
      art: <div className={styles.stamp}>게릴라 일정<strong>{number(s.surprise)}회</strong>예고 없이 찾아온 방송</div>,
    });
  }

  result.push({
    label: '사이트의 발자취',
    title: <>달력 한 장에서<br />시작했어요.</>,
    text: <>방송을 기다리고, 여러 시점을 함께 보고, 다시 웃고 싶은 장면을 모을 수 있게 됐어요.</>,
    tone: 'blue',
    art: (
      <ol className={styles.timeline} aria-label="기능별 첫 개발 기록">
        <li><span>04.18</span>방송 캘린더</li>
        <li><span>04.26</span>클립 모음</li>
        <li><span>04.29</span>라이브 멀티뷰</li>
        <li><span>05.04</span>하츠 오브 아이언 전적</li>
        <li><span>10.18</span>이번 주 추천 클립</li>
      </ol>
    ),
  });
  if (c?.total) {
    result.push({
      label: '클립 보관함',
      title: <>방송이 끝나도<br />남은 장면들</>,
      text: <>{RECAP_YEAR}년에 사이트에 등록한 클립이에요.{c.votes > 0 && <><br />여러분이 남긴 추천은 누적 {number(c.votes)}표예요.</>}</>,
      art: <div className={styles.stamp}>지도동 클립<strong>{number(c.total)}개</strong>다시 보고 싶은 순간</div>,
      tone: 'lime',
    });
    const pick = c.favorite;
    const thinYearPick = !!pick && pick.source !== 'week' && pick.votes < 5 && (c.top?.length ?? 0) > 0;
    if (thinYearPick) {
      result.push({
        label: '팬들이 남긴 추천',
        title: <>아직 표가<br />모이는 중</>,
        text: <>지금까지 추천이 모인 장면이에요.<br />표가 더 쌓이면 올해의 명장면이 정해져요.</>,
        art: (
          <ol className={styles.ranks}>
            {c.top.map((row, index) => (
              <li key={row.url}>
                <span>{pad(index + 1)}</span>
                <strong>{row.title}</strong>
                <b>{number(row.votes)}표</b>
              </li>
            ))}
          </ol>
        ),
      });
    } else if (pick) {
      const embed = extractChzzkClipId(pick.url);
      result.push({
        label: pick.source === 'week' ? '이번 주 추천' : '팬들이 고른 명장면',
        title: pick.source === 'week' ? <>이번 주<br />팬들이 고른 장면</> : <>여러분의<br />추천 1위</>,
        text: pick.source === 'week'
          ? <>{pick.title}<br />이번 주 추천 {number(pick.votes)}표</>
          : <>{pick.title}<br />누적 추천 {number(pick.votes)}표{c.tied > 1 && ` · 공동 1위 ${c.tied}개 중 한 편`}</>,
        art: (
          <div className={styles.video}>
            {embed && <iframe title={pick.title} src={`https://chzzk.naver.com/embed/clip/${embed}`} allowFullScreen />}
            {/^https?:\/\//i.test(pick.url) && (
              <a href={pick.url} target="_blank" rel="noopener noreferrer">원본 클립 보기 <ArrowUpRight size={20} /></a>
            )}
          </div>
        ),
      });
    }
  }
  result.push({
    label: '에필로그',
    title: <>함께해 줘서<br />고마워요!</>,
    text: <>다음 달력에도 우리 같이 만나요.<br />{RECAP_YEAR + 1}년에도 지도동에서.</>,
    art: globe,
  });
  return result;
}

export default function RecapStory(data: RecapData) {
  const slides = chapters(data);
  const [index, setIndex] = useState(0);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const toast = useToast();
  const last = slides.length - 1;
  const current = Math.min(index, last);
  const slide = slides[current];
  const end = current === last;

  const goTo = useCallback((next: number) => {
    const clamped = Math.max(0, Math.min(last, next));
    setIndex(clamped);
    const hash = `#${clamped + 1}`;
    if (window.location.hash !== hash) history.replaceState(null, '', hash);
  }, [last]);

  useEffect(() => {
    function syncHash() {
      const fromHash = Number(window.location.hash.replace('#', ''));
      if (Number.isInteger(fromHash) && fromHash >= 1 && fromHash <= slides.length) {
        setIndex(fromHash - 1);
      }
    }
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, [slides.length]);

  useEffect(() => {
    function keyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.target instanceof Element && event.target !== document.body && !root.current?.contains(event.target)) return;
      if (event.key === 'ArrowLeft') goTo(current - 1);
      if (event.key === 'ArrowRight') goTo(current + 1);
      if (event.key === 'Home') goTo(0);
      if (event.key === 'End') goTo(last);
    }
    window.addEventListener('keydown', keyDown);
    return () => window.removeEventListener('keydown', keyDown);
  }, [current, goTo, last]);

  async function share() {
    const url = `${getShareableSiteUrl()}/recap#${current + 1}`;
    try {
      if (navigator.share) await navigator.share({ title: `${RECAP_YEAR} 지도동 리캡`, url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success('리캡 링크를 복사했어요.');
      }
    } catch (error) {
      if (!(error instanceof Error && error.name === 'AbortError')) toast.error('공유하지 못했어요. 주소를 복사해 주세요.');
    }
  }

  return (
    <div
      ref={root}
      className={styles.story}
      data-tone={slide.tone}
      role="region"
      aria-label={`${RECAP_YEAR} 지도동 리캡`}
      onTouchStart={(event) => {
        const point = event.touches[0];
        touch.current = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
      }}
      onTouchEnd={(event) => {
        if (!touch.current) return;
        const point = event.changedTouches[0];
        const dx = point.clientX - touch.current.x;
        const dy = point.clientY - touch.current.y;
        touch.current = null;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) {
          goTo(current + (dx < 0 ? 1 : -1));
        }
      }}
    >
      <div className={styles.frame}>
        <div className={styles.mast}>
          <Compass size={22} /> MAP-DYOA / {RECAP_YEAR}
          <button onClick={share} aria-label="리캡 공유"><Share2 size={19} /></button>
        </div>
        <div className={styles.track} aria-hidden>
          {slides.map(({ label }, i) => <i key={label} data-on={i <= current} />)}
        </div>
        <div className="sr-only" aria-live="polite">{current + 1} / {slides.length} {slide.label}</div>
        <div className={styles.viewport} key={slide.label}>
          <div className={styles.spread}>
            <div className={styles.copy}>
              <p className={styles.label}>{pad(current + 1)} &nbsp; / &nbsp; {slide.label}</p>
              <h1 className={current === 0 ? styles.cover : undefined}>{slide.title}</h1>
              <p className={styles.description}>{slide.text}</p>
              {current === 0 && (!data.schedules || !data.clips) && (
                <p className={styles.warning}>
                  {[!data.schedules && '일정', !data.clips && '클립'].filter(Boolean).join('·')} 기록을 불러오지 못했어요. <a href="/recap">다시 시도</a>
                </p>
              )}
              {end && (
                <div className={styles.actions}>
                  <button onClick={share}><Share2 size={17} />공유하기</button>
                  {(!!data.schedules?.total || !!data.clips?.total) && (
                    <button onClick={() => savePoster(data).catch(() => toast.error('이미지를 저장하지 못했어요.'))}>
                      <Download size={17} />이미지 저장
                    </button>
                  )}
                  <Link href="/calendar/monthly">자세한 통계 보기</Link>
                </div>
              )}
            </div>
            <div className={styles.art}>{slide.art}</div>
          </div>
        </div>
        <div className={styles.controls}>
          <span>{pad(current + 1)} / {pad(slides.length)}</span>
          {current > 0 && <button aria-label="이전 장" onClick={() => goTo(current - 1)}><ArrowLeft /></button>}
          <button className={styles.next} onClick={() => goTo(end ? 0 : current + 1)}>
            {end ? '다시 보기' : current === 0 ? '한 해 돌아보기' : '다음'}
            {end ? <RotateCcw size={20} /> : <ArrowRight size={22} />}
          </button>
        </div>
      </div>
    </div>
  );
}
