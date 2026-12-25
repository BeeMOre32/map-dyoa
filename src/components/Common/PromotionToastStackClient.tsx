'use client';

import { usePathname } from 'next/navigation';
import HelpToast from './HelpToast';

export default function PromotionToastStackClient() {
  const pathname = usePathname();
  if (pathname === '/recap') return null;

  return (
    <div className="pointer-events-none fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] z-[280] flex flex-col items-stretch gap-2 sm:inset-x-auto sm:bottom-4 sm:right-4 sm:w-[min(320px,calc(100vw-2rem))] sm:items-end">
      <HelpToast stacked />
    </div>
  );
}
