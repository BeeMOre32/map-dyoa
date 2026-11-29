'use client';

import { Button } from '@heroui/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CalendarPeriodNavProps {
  onPrev: () => void;
  onNext: () => void;
}

export default function CalendarPeriodNav({ onPrev, onNext }: CalendarPeriodNavProps) {
  return (
    <div className="flex items-center gap-1">
      <Button isIconOnly size="sm" variant="outline" aria-label="이전" onPress={onPrev}>
        <ChevronLeft className="size-4" />
      </Button>
      <Button isIconOnly size="sm" variant="outline" aria-label="다음" onPress={onNext}>
        <ChevronRight className="size-4" />
      </Button>
    </div>
  );
}
