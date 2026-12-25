'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'motion/react';
import { Calendar, Users, Clapperboard, Sword, Radio, Compass } from 'lucide-react';
import { useLiveStatus } from '@/hooks/useLiveStatus';
import { isBongnudoSeasonActive } from '@/lib/bongnudo';

const tabs = [
  { id: 'calendar', label: '스케줄', href: '/calendar', icon: Calendar },
  { id: 'streamers', label: '멤버·라이브', href: '/streamers', icon: Users },
  { id: 'clips', label: '클립', href: '/clips', icon: Clapperboard },
  { id: 'bongnudo', label: '봉누도', href: '/bongnudo', icon: Radio },
  { id: 'hoi4', label: '전적', href: '/hoi4', icon: Sword },
  { id: 'recap', label: '리캡', href: '/recap', icon: Compass },
];

function isModalPath(pathname: string) {
  return (
    pathname.includes('/calendar/schedule/') ||
    pathname.includes('/calendar/day/') ||
    pathname.includes('/streamers/detail/') ||
    pathname.includes('/multiview')
  );
}

function useVisibleTabs() {
  return tabs.filter((tab) => tab.id !== 'bongnudo' || isBongnudoSeasonActive());
}

export default function Navigation() {
  const pathname = usePathname();
  const { liveIds } = useLiveStatus();
  const liveCount = liveIds.size;
  const visible = useVisibleTabs();

  if (isModalPath(pathname)) return null;

  // 탭이 없는 경로에서도 첫 메뉴를 자동 선택하지 않고 URL만으로 활성 상태를 표시한다.
  return (
    <nav
      aria-label="지도동 메뉴"
      className="tabs__list-container hidden w-max max-w-full overflow-x-auto p-1 sm:flex"
    >
      {visible.map((tab) => {
        const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
        const live = tab.id === 'streamers' && liveCount > 0;
        return (
          <Link
            key={tab.id}
            href={tab.href}
            aria-current={active ? 'page' : undefined}
            aria-label={live ? `${tab.label} ${liveCount}명 방송 중` : tab.label}
            data-selected={active}
            className={`tabs__tab !h-auto !w-auto shrink-0 gap-1 !whitespace-nowrap px-2 py-1.5 sm:px-4 ${
              tab.id === 'hoi4' ? 'data-[selected=true]:text-amber-600' : ''
            } ${
              tab.id === 'recap'
                ? '!bg-[#111838] !text-[#d3fc64] data-[selected=true]:!bg-[#d3fc64] data-[selected=true]:!text-[#111838]'
                : ''
            } ${live ? 'data-[selected=true]:text-red-600' : ''}`}
          >
            {live && !active ? (
              <motion.span
                aria-hidden
                className="pointer-events-none absolute inset-0 rounded-2xl border border-red-200/70 bg-red-50 dark:border-red-700/50 dark:bg-red-900/20"
                animate={{ opacity: [0.45, 1, 0.45] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              />
            ) : null}
            <tab.icon className="relative z-10 size-3.5 shrink-0 sm:size-4" />
            <span className="relative z-10 hidden whitespace-nowrap sm:inline">{tab.label}</span>
            {tab.id === 'recap' ? (
              <span className="relative z-10 rounded-full bg-[#d3fc64] px-1.5 py-0.5 text-[9px] font-black leading-none text-[#111838]">
                2026
              </span>
            ) : null}
            {live ? (
              <span className="relative z-10 inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-black leading-none text-white">
                {liveCount}
              </span>
            ) : null}
            {active && <span aria-hidden className="tabs__indicator" />}
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileTabBar() {
  const pathname = usePathname();
  const { liveIds } = useLiveStatus();
  const liveCount = liveIds.size;
  const visible = useVisibleTabs();

  if (isModalPath(pathname)) return null;

  return (
    <nav
      aria-label="지도동 메뉴"
      className="z-40 shrink-0 border-t border-slate-200/80 bg-white/95 px-1 pb-[max(0.35rem,env(safe-area-inset-bottom))] pt-1 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/95 sm:hidden"
    >
      <div className="grid auto-cols-fr grid-flow-col">
        {visible.map((tab) => {
          const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          const live = tab.id === 'streamers' && liveCount > 0;
          const recap = tab.id === 'recap';
          return (
            <Link
              key={tab.id}
              href={tab.href}
              aria-current={active ? 'page' : undefined}
              aria-label={live ? `${tab.label} ${liveCount}명 방송 중` : tab.label}
              className={`relative flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[10px] font-black ${
                recap
                  ? active
                    ? 'bg-[#d3fc64] text-[#111838]'
                    : 'bg-[#111838] text-[#d3fc64]'
                  : active
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-slate-500 dark:text-slate-400'
              } ${live && active ? 'text-red-600' : ''}`}
            >
              <tab.icon className="size-4" />
              <span className="leading-none">{tab.label}</span>
              {live ? (
                <span className="absolute right-1.5 top-1 inline-flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-red-500 px-0.5 text-[8px] font-black leading-none text-white">
                  {liveCount}
                </span>
              ) : null}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
