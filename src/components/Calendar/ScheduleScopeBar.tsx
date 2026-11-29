'use client';

import { Button } from '@heroui/react';
import type { ScheduleScope } from '@/lib/schedule-scope';

const SCOPES: { id: ScheduleScope; label: string; title: string }[] = [
  { id: 'both', label: '같이', title: '주요 일정과 스트리머 개인 방송을 함께 봅니다' },
  { id: 'major', label: '주요', title: '두 명 이상이 참여하는 합방·공유 일정' },
  { id: 'personal', label: '개인', title: '스트리머 한 명의 단독 방송' },
];

export default function ScheduleScopeBar({
  scope,
  onScope,
}: {
  scope: ScheduleScope;
  onScope: (scope: ScheduleScope) => void;
}) {
  return (
    <div className="flex shrink-0 items-center gap-1">
      {SCOPES.map((item) => (
        <Button
          key={item.id}
          size="sm"
          variant={scope === item.id ? 'primary' : 'tertiary'}
          onPress={() => onScope(item.id)}
        >
          <span title={item.title}>{item.label}</span>
        </Button>
      ))}
    </div>
  );
}
