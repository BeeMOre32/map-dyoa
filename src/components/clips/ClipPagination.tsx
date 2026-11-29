'use client';

import { Button } from '@heroui/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { buildPageItems } from '@/hooks/useClipNavigation';

interface ClipPaginationProps {
  currentPage: number;
  totalPages: number;
  isPending?: boolean;
  onNavigate: (page: number) => void;
}

export function ClipPagination({
  currentPage,
  totalPages,
  isPending,
  onNavigate,
}: ClipPaginationProps) {
  if (totalPages <= 1) return null;

  const pageItems = buildPageItems(totalPages, currentPage);

  return (
    <div className="flex shrink-0 items-center justify-center gap-1 border-t border-slate-100 px-4 py-3 dark:border-slate-800">
      <Button
        isIconOnly
        size="sm"
        variant="outline"
        aria-label="이전 페이지"
        isDisabled={currentPage <= 1 || isPending}
        onPress={() => onNavigate(currentPage - 1)}
      >
        <ChevronLeft className="size-4" />
      </Button>
      {pageItems.map((item, i) =>
        item === 'ellipsis' ? (
          <span key={`e${i}`} className="px-1 text-sm text-zinc-400">
            …
          </span>
        ) : (
          <Button
            key={item}
            isIconOnly
            size="sm"
            variant={item === currentPage ? 'primary' : 'outline'}
            isDisabled={isPending}
            aria-label={`${item}페이지`}
            onPress={() => onNavigate(item)}
          >
            {item}
          </Button>
        ),
      )}
      <Button
        isIconOnly
        size="sm"
        variant="outline"
        aria-label="다음 페이지"
        isDisabled={currentPage >= totalPages || isPending}
        onPress={() => onNavigate(currentPage + 1)}
      >
        <ChevronRight className="size-4" />
      </Button>
    </div>
  );
}
