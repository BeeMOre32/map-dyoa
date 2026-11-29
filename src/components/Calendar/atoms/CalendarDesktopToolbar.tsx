'use client';

import { Button } from '@heroui/react';
import { Calendar as CalendarIcon, LayoutGrid, Lock, Plus } from 'lucide-react';
import type { CalendarViewMode } from '@/lib/calendar/calendarViewUtils';

interface CalendarDesktopToolbarProps {
  viewMode: CalendarViewMode;
  isLoggedIn: boolean;
  onGoToday: () => void;
  onSetViewMode: (mode: CalendarViewMode) => void;
  onOpenCreateModal: () => void;
}

export default function CalendarDesktopToolbar({
  viewMode,
  isLoggedIn,
  onGoToday,
  onSetViewMode,
  onOpenCreateModal,
}: CalendarDesktopToolbarProps) {
  return (
    <div className="hidden w-full flex-wrap items-center gap-2 md:flex md:w-auto md:flex-nowrap md:justify-end">
      <Button size="sm" variant="outline" onPress={onGoToday}>
        오늘
      </Button>
      <div className="flex shrink-0 items-center gap-1">
        <Button
          size="sm"
          variant={viewMode === 'weekly' ? 'primary' : 'tertiary'}
          onPress={() => onSetViewMode('weekly')}
        >
          <LayoutGrid className="size-4" />
          주간
        </Button>
        <Button
          size="sm"
          variant={viewMode === 'monthly' ? 'primary' : 'tertiary'}
          onPress={() => onSetViewMode('monthly')}
        >
          <CalendarIcon className="size-4" />
          월간
        </Button>
      </div>
      <Button size="sm" variant={isLoggedIn ? 'primary' : 'secondary'} onPress={onOpenCreateModal}>
        {isLoggedIn ? <Plus className="size-4" /> : <Lock className="size-4" />}
        일정 추가
      </Button>
    </div>
  );
}
