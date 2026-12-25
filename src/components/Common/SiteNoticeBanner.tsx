'use client';

import { useState, useSyncExternalStore } from 'react';
import { AlertTriangle, Info, X } from 'lucide-react';
import { SITE_NOTICE_DISMISS_KEY, type SiteNoticeView } from './site-notice-shared';

const STYLES = {
  WARNING: {
    wrap: 'border-amber-200/80 bg-amber-50 dark:border-amber-800/60 dark:bg-amber-950/80',
    icon: 'text-amber-600 dark:text-amber-400',
    title: 'text-amber-950 dark:text-amber-100',
    body: 'text-amber-800/90 dark:text-amber-200/90',
    btn: 'text-amber-400 hover:bg-amber-200/50 hover:text-amber-700 dark:hover:bg-amber-800/50 dark:hover:text-amber-200',
    Icon: AlertTriangle,
  },
  INFO: {
    wrap: 'border-indigo-200/80 bg-indigo-50 dark:border-indigo-800/60 dark:bg-indigo-950/80',
    icon: 'text-indigo-600 dark:text-indigo-400',
    title: 'text-indigo-950 dark:text-indigo-100',
    body: 'text-indigo-800/90 dark:text-indigo-200/90',
    btn: 'text-indigo-400 hover:bg-indigo-200/50 hover:text-indigo-700 dark:hover:bg-indigo-800/50 dark:hover:text-indigo-200',
    Icon: Info,
  },
} as const;

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function isDismissed(dismissKey: string) {
  try {
    const dismissed: string[] = JSON.parse(localStorage.getItem(SITE_NOTICE_DISMISS_KEY) ?? '[]');
    return dismissed.includes(dismissKey);
  } catch {
    return false;
  }
}

function emit() {
  listeners.forEach((listener) => listener());
}

export default function SiteNoticeBanner({ notice }: { notice: SiteNoticeView }) {
  const dismissKey = notice.dismissKey;
  const dismissed = useSyncExternalStore(
    subscribe,
    () => isDismissed(dismissKey),
    () => true,
  );
  const [closed, setClosed] = useState(false);

  const dismiss = () => {
    try {
      const stored: string[] = JSON.parse(localStorage.getItem(SITE_NOTICE_DISMISS_KEY) ?? '[]');
      localStorage.setItem(
        SITE_NOTICE_DISMISS_KEY,
        JSON.stringify([...new Set([...stored, dismissKey])].slice(-30)),
      );
    } catch {}
    setClosed(true);
    emit();
  };

  if (dismissed || closed) return null;

  const s = notice.level === 'WARNING' ? STYLES.WARNING : STYLES.INFO;
  const Icon = s.Icon;

  return (
    <div className={`shrink-0 border-b px-3 py-2.5 sm:px-4 ${s.wrap}`}>
      <div className="mx-auto flex max-w-6xl items-start gap-3">
        <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${s.icon}`} />
        <div className="min-w-0 flex-1">
          <p className={`text-sm font-black ${s.title}`}>{notice.title}</p>
          {notice.body && (
            <p className={`mt-0.5 whitespace-pre-line text-xs font-medium leading-relaxed ${s.body}`}>
              {notice.body}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={dismiss}
          className={`shrink-0 rounded-lg p-1 transition-colors ${s.btn}`}
          aria-label="공지 닫기"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
