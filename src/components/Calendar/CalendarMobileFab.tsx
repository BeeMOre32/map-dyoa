'use client';

import { AnimatePresence, motion } from 'motion/react';
import { Button } from '@heroui/react';
import { Clock3, X } from 'lucide-react';
import type { CalendarViewMode } from '@/lib/calendar/calendarViewUtils';

interface CalendarMobileFabProps {
  isOpen: boolean;
  viewMode: CalendarViewMode;
  onToggle: () => void;
  onClose: () => void;
  onGoToday: () => void;
  onToggleViewMode: () => void;
  onOpenCreateModal: () => void;
}

export default function CalendarMobileFab({
  isOpen,
  viewMode,
  onToggle,
  onClose,
  onGoToday,
  onToggleViewMode,
  onOpenCreateModal,
}: CalendarMobileFabProps) {
  return (
    <>
      <AnimatePresence>
        {isOpen ? (
          <div className="fixed inset-0 z-40 md:hidden" onClick={onClose}>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/25 backdrop-blur-[1px]"
            />
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.97 }}
              transition={{ duration: 0.16 }}
              className="absolute bottom-[calc(11.25rem+env(safe-area-inset-bottom,0px))] right-4 w-52 rounded-2xl border border-slate-200 bg-white/95 p-2 shadow-xl backdrop-blur dark:border-slate-700 dark:bg-slate-900/95"
              onClick={(e) => e.stopPropagation()}
            >
              <Button fullWidth variant="ghost" className="justify-start" onPress={onGoToday}>
                오늘로 이동
              </Button>
              <Button fullWidth variant="ghost" className="justify-start" onPress={onToggleViewMode}>
                보기 전환 ({viewMode === 'weekly' ? '월간' : '주간'})
              </Button>
              <Button
                fullWidth
                variant="secondary"
                className="justify-start"
                onPress={() => {
                  onClose();
                  onOpenCreateModal();
                }}
              >
                일정 추가
              </Button>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>

      <Button
        isIconOnly
        className="fixed bottom-[calc(8.25rem+env(safe-area-inset-bottom,0px))] right-3 z-50 md:hidden sm:right-4"
        aria-label="빠른 메뉴 열기"
        onPress={onToggle}
      >
        {isOpen ? <X className="size-5" /> : <Clock3 className="size-5" />}
      </Button>
    </>
  );
}
