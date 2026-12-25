import { getActiveSiteNotice } from '@/lib/data-fetching';
import AnnouncementToast from './AnnouncementToast';
import PromotionToastStackClient from './PromotionToastStackClient';
import SiteNoticeBanner from './SiteNoticeBanner';
import SiteNoticePopup from './SiteNoticePopup';
import type { SiteNoticeView } from './site-notice-shared';

/**
 * 사이트 공지 + 안내 토스트.
 * - 긴급(URGENT) 공지 → 중앙 팝업 모달
 * - 주의/정보(WARNING·INFO) 공지 → 헤더 아래 배너
 * 공지는 항상 살아있는 Prisma DB에서 조회하므로 도메인 서버 장애 시에도 노출된다.
 */
export default async function PromotionToastStack() {
  let view: SiteNoticeView | null = null;
  try {
    const notice = await getActiveSiteNotice();
    if (notice) {
      view = {
        level: notice.level,
        title: notice.title,
        body: notice.body,
        dismissKey: `${notice.id}:${new Date(notice.updatedAt).getTime()}`,
      };
    }
  } catch {
    view = null;
  }

  const isUrgent = view?.level === 'URGENT';

  return (
    <>
      {view && isUrgent && <SiteNoticePopup notice={view} />}
      {view && !isUrgent && <SiteNoticeBanner notice={view} />}
      <AnnouncementToast inline suppressTitle={view && !isUrgent ? view.title : null} />
      <PromotionToastStackClient />
    </>
  );
}
