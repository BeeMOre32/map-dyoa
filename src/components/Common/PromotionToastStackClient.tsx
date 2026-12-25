'use client';

import { usePathname } from 'next/navigation';
import AnnouncementToast from './AnnouncementToast';
import HelpToast from './HelpToast';
import SiteNoticeToast from './SiteNoticeToast';
import type { SiteNoticeView } from './site-notice-shared';

export default function PromotionToastStackClient({
  siteNotice,
}: {
  siteNotice: SiteNoticeView | null;
}) {
  // 리캡 하단의 장 넘김 버튼을 가리지 않는다. 긴급 공지는 별도 팝업으로 유지된다.
  const pathname = usePathname();
  if (pathname === '/recap') return null;

  return (
    <div className="pointer-events-none fixed top-[4.25rem] right-3 z-[280] flex w-[min(320px,calc(100vw-1.5rem))] flex-col items-end gap-2 sm:top-[5.25rem] sm:right-4">
      {siteNotice && <SiteNoticeToast notice={siteNotice} stacked />}
      <AnnouncementToast stacked />
      <HelpToast stacked />
    </div>
  );
}
