'use client';

import { useState } from 'react';
import { X, Link as LinkIcon, Clapperboard, Tv, Search, Users, Loader2, Check } from 'lucide-react';
import { Alert, Button, Input, Label, TextField } from '@heroui/react';
import { motion, AnimatePresence } from 'motion/react';
import { useEscapeKey } from '@/hooks/useEscapeKey';
import { useModalDismiss } from '@/hooks/useModalDismiss';
import { useScrollLock } from '@/hooks/useScrollLock';
import { backdropVariants, smoothModalVariants } from '@/lib/modalVariants';
import { clipModalRevealContainer, clipModalRevealItem } from '@/lib/clipMotion';
import { useClipForm } from '@/hooks/useClipForm';
import { getStreamerImagePath } from '@/lib/utils';
import type { Streamer } from '@prisma/client';
import type { FlattenedSchedule } from '@/lib/schedule-formatters';
import type { ClipWithParticipants } from '@/types/entities';
import ScheduleSearchSelect from './ScheduleSearchSelect';
import StreamerAvatar from '../streamer/StreamerAvatar';
import ClipCandidateRegisterTab from './ClipCandidateRegisterTab';

interface CreateClipModalProps {
  streamers: Streamer[];
  schedules: FlattenedSchedule[];
  onClose: () => void;
  initialData?: ClipWithParticipants;
  bongnudoPreset?: boolean;
  mother?: string;
}

const labelClass = 'text-xs font-medium text-zinc-500';

function MetaStatusIcon({ fetchingMeta, metaStatus }: { fetchingMeta: boolean; metaStatus: 'idle' | 'ok' | 'fail' }) {
  if (fetchingMeta) return <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-400 animate-spin" />;
  if (metaStatus === 'ok') return <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-emerald-500">✓</span>;
  if (metaStatus === 'fail') return <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400">수동입력</span>;
  return null;
}

export default function CreateClipModal({
  streamers,
  schedules,
  onClose,
  initialData,
  bongnudoPreset = false,
  mother = '/clips',
}: CreateClipModalProps) {
  const dismiss = useModalDismiss({ mother, onClose });
  const form = useClipForm(streamers, schedules, dismiss, initialData, { bongnudoPreset });
  const [mode, setMode] = useState<'form' | 'candidates'>('form');
  const showCandidates = !form.isEdit && mode === 'candidates';
  useEscapeKey(dismiss);
  useScrollLock();

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      variants={backdropVariants}
      initial="hidden"
      animate="visible"
      exit="hidden"
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={dismiss} />
      <motion.div
        className={`relative flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900 sm:rounded-3xl ${
          showCandidates ? 'max-w-xl' : 'max-w-lg'
        }`}
        variants={smoothModalVariants}
        initial="hidden"
        animate="visible"
        exit="hidden"
      >
        {/* 헤더 */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-4 dark:border-slate-800 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-100 dark:bg-indigo-900/40">
              <Clapperboard className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <p className="text-xs text-zinc-500">
                {form.asBongnudo ? '봉누도 2' : form.isEdit ? '수정' : '새 클립'}
              </p>
              <h2 className="text-lg font-semibold">
                {form.isEdit
                  ? '클립 수정'
                  : showCandidates
                    ? '인기 클립 후보'
                    : form.asBongnudo
                      ? '봉누도 클립 추가'
                      : '클립 추가'}
              </h2>
            </div>
          </div>
          <Button isIconOnly size="sm" variant="ghost" aria-label="닫기" onPress={dismiss}>
            <X className="size-4" />
          </Button>
        </div>

        {!form.isEdit && (
          <div className="flex shrink-0 gap-2 px-4 pt-4 sm:px-6">
            {(
              [
                ['form', '직접 입력'],
                ['candidates', '인기 후보'],
              ] as const
            ).map(([key, label]) => (
              <Button
                key={key}
                size="sm"
                variant={mode === key ? 'primary' : 'tertiary'}
                onPress={() => setMode(key)}
              >
                {label}
              </Button>
            ))}
          </div>
        )}

        {showCandidates ? (
          <ClipCandidateRegisterTab />
        ) : (
        <motion.form
          id="clip-form"
          onSubmit={form.handleSubmit}
          variants={clipModalRevealContainer}
          initial="hidden"
          animate="visible"
          className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-6"
        >
          <motion.section variants={clipModalRevealItem}>
            <button
              type="button"
              onClick={() => form.setAsBongnudo((on) => !on)}
              className={`flex w-full items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left text-[13px] font-bold ${
                form.asBongnudo
                  ? 'border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-100'
                  : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <span>봉누도 전용 클립</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-black ${
                  form.asBongnudo
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-400'
                }`}
              >
                {form.asBongnudo ? '켜짐' : '꺼짐'}
              </span>
            </button>
            {form.asBongnudo ? (
              <p className="mt-1.5 px-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                제목에 봉누도가 들어가고, 스트리머는 봉누도 참가 인원만 고릅니다.
              </p>
            ) : null}
          </motion.section>

          {/* 클립 URL */}
          <motion.section variants={clipModalRevealItem} className="space-y-1.5" data-zod-field="url">
            <TextField
              isRequired
              type="url"
              value={form.url}
              onChange={form.handleUrlChange}
              className="w-full"
            >
              <Label>클립 URL</Label>
              <div className="relative">
                <LinkIcon className="pointer-events-none absolute left-3 top-1/2 z-[1] size-4 -translate-y-1/2 text-zinc-400" />
                <Input className="pl-9 pr-16" placeholder="https://chzzk.naver.com/clips/..." />
                <MetaStatusIcon fetchingMeta={form.fetchingMeta} metaStatus={form.metaStatus} />
              </div>
            </TextField>
          </motion.section>

          {/* 연관된 스트리머 */}
          <motion.section variants={clipModalRevealItem} className="space-y-2" data-zod-field="streamerIds">
            <label className={labelClass}>
              <span className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" />
                연관된 스트리머 *
              </span>
            </label>

            <AnimatePresence mode="popLayout">
              {form.selectedIds.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex flex-wrap gap-1.5 overflow-hidden"
                >
                  <AnimatePresence mode="popLayout">
                    {form.selectedIds.map((id) => {
                      const s = streamers.find((x) => x.id === id);
                      if (!s) return null;
                      const color = form.getStreamerChipColor(s.id, s.colorCode);
                      return (
                        <motion.button
                          key={id}
                          layout
                          initial={{ scale: 0.75, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.75, opacity: 0 }}
                          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                          type="button"
                          onClick={() => form.toggleStreamer(id)}
                          className="flex items-center gap-1 rounded-xl py-1 pl-2.5 pr-1.5 text-[11px] font-black text-white transition-opacity hover:opacity-80"
                          style={{ backgroundColor: color }}
                        >
                          <StreamerAvatar
                            colorCode={color}
                            name={s.name}
                            size="xs"
                            imgSrc={s.profileImg ?? getStreamerImagePath(s.name)}
                          />
                          {s.name}
                        </motion.button>
                      );
                    })}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                value={form.streamerSearch}
                onChange={(e) => form.setStreamerSearch(e.target.value)}
                placeholder="이름 또는 초성으로 검색..."
                className="w-full pl-9 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 dark:focus:ring-indigo-700 transition-all"
              />
            </div>

            <div className="border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden bg-white dark:bg-slate-900">
              <div className="max-h-48 overflow-y-auto p-3">
                {form.filteredStreamers.length === 0 ? (
                  <p className="py-6 text-sm text-center text-slate-400 font-bold">검색 결과가 없습니다</p>
                ) : (
                  <div className="grid grid-cols-4 gap-1.5">
                    {form.filteredStreamers.map((s) => {
                      const isSelected = form.selectedIds.includes(s.id);
                      const color = form.getStreamerChipColor(s.id, s.colorCode);
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => form.toggleStreamer(s.id)}
                          className="group flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                        >
                          <div
                            className="relative shrink-0"
                            style={isSelected ? { outline: `3px solid ${color}`, outlineOffset: 2, borderRadius: 14 } : undefined}
                          >
                            <StreamerAvatar
                              name={s.name}
                              imgSrc={s.profileImg ?? getStreamerImagePath(s.name)}
                              colorCode={s.colorCode}
                              streamerId={s.id}
                              size="medium"
                            />
                            {isSelected && (
                              <div className="absolute inset-0 bg-black/40 rounded-2xl flex items-center justify-center">
                                <Check className="w-5 h-5 text-white" strokeWidth={3} />
                              </div>
                            )}
                          </div>
                          <span
                            className={`text-[11px] font-bold leading-tight text-center line-clamp-1 w-full transition-colors ${
                              isSelected
                                ? 'text-indigo-600 dark:text-indigo-400'
                                : 'text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {s.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </motion.section>

          {/* 진행된 방송 */}
          <motion.section variants={clipModalRevealItem} className="space-y-1.5">
            <label className={labelClass}>
              <span className="flex items-center gap-1.5">
                <Tv className="w-3.5 h-3.5" />
                진행된 방송{' '}
                <span className="text-slate-300 normal-case font-bold">(선택)</span>
              </span>
            </label>
            <ScheduleSearchSelect
              schedules={form.filteredSchedules}
              value={form.scheduleId}
              onChange={form.setScheduleId}
              disabled={form.selectedIds.length === 0}
            />
          </motion.section>

          {/* 클립 제목 */}
          <motion.section variants={clipModalRevealItem} data-zod-field="title">
            <TextField isRequired value={form.title} onChange={form.setTitle} className="w-full">
              <Label>클립 제목</Label>
              <Input placeholder="클립 제목을 입력하세요" />
            </TextField>
          </motion.section>

          {/* 썸네일 */}
          <motion.section variants={clipModalRevealItem} className="space-y-1.5">
            <label className={labelClass}>
              썸네일 URL{' '}
              <span className="text-slate-300 normal-case font-bold">(선택 · 치지직 자동 추출)</span>
            </label>
            <AnimatePresence mode="wait">
              {form.thumbnailUrl && (
                <motion.div
                  key={form.thumbnailUrl}
                  initial={{ opacity: 0, height: 0, scale: 0.98 }}
                  animate={{ opacity: 1, height: 'auto', scale: 1 }}
                  exit={{ opacity: 0, height: 0, scale: 0.98 }}
                  transition={{ type: 'spring', damping: 28, stiffness: 340 }}
                  className="relative aspect-video w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={form.thumbnailUrl}
                    alt="썸네일 미리보기"
                    className="h-full w-full object-cover"
                    onError={() => form.setThumbnailUrl('')}
                  />
                  <button
                    type="button"
                    onClick={() => form.setThumbnailUrl('')}
                    className="absolute right-2 top-2 rounded-lg bg-black/50 p-1 text-white transition-colors hover:bg-black/70"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
            <TextField type="url" value={form.thumbnailUrl} onChange={form.setThumbnailUrl} className="w-full">
              <Label className="sr-only">썸네일 URL</Label>
              <Input placeholder="https://..." />
            </TextField>
          </motion.section>

          {/* 날짜 & 설명 */}
          <motion.section variants={clipModalRevealItem} className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className={labelClass}>
                클립 날짜{' '}
                <span className="text-slate-300 normal-case font-bold">(선택)</span>
              </label>
              <TextField type="date" value={form.clipDate} onChange={form.setClipDate} className="w-full">
                <Label className="sr-only">클립 날짜</Label>
                <Input />
              </TextField>
            </div>
            <div className="space-y-1.5">
              <label className={labelClass}>
                설명{' '}
                <span className="text-slate-300 normal-case font-bold">(선택)</span>
              </label>
              <TextField value={form.description} onChange={form.setDescription} className="w-full">
                <Label className="sr-only">설명</Label>
                <Input placeholder="한줄 설명..." />
              </TextField>
            </div>
          </motion.section>

          {form.error ? (
            <Alert status="danger">
              <Alert.Indicator />
              <Alert.Content>
                <Alert.Description>{form.error}</Alert.Description>
              </Alert.Content>
            </Alert>
          ) : null}

          <div className="flex gap-2 pt-2">
            <Button type="button" variant="outline" fullWidth onPress={dismiss}>
              취소
            </Button>
            <Button type="submit" fullWidth isDisabled={form.submitting}>
              {form.submitting
                ? form.isEdit
                  ? '수정 중...'
                  : '추가 중...'
                : form.isEdit
                  ? '수정 완료'
                  : form.asBongnudo
                    ? '봉누도 클립 추가'
                    : '클립 추가'}
            </Button>
          </div>
        </motion.form>
        )}
      </motion.div>
    </motion.div>
  );
}
