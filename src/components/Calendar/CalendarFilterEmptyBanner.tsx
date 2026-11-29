'use client';

import { motion } from 'motion/react';
import { Button } from '@heroui/react';
import { FilterX } from 'lucide-react';

interface CalendarFilterEmptyBannerProps {
  favoritesOnly: boolean;
  onClear: () => void;
}

export default function CalendarFilterEmptyBanner({
  favoritesOnly,
  onClear,
}: CalendarFilterEmptyBannerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 320, damping: 30 }}
      className="mb-3 flex flex-col gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/90 px-4 py-3 dark:border-amber-900/50 dark:bg-amber-950/30 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-2.5">
        <FilterX className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
        <p className="text-sm font-bold text-amber-900 dark:text-amber-100">
          {favoritesOnly
            ? '즐겨찾기 멤버에 해당하는 일정이 이 기간에 없어요.'
            : '선택한 멤버·게임에 해당하는 일정이 이 기간에 없어요.'}
        </p>
      </div>
      <Button size="sm" variant="outline" onPress={onClear}>
        필터 초기화
      </Button>
    </motion.div>
  );
}
