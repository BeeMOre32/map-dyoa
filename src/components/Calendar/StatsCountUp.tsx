'use client';

interface StatsCountUpProps {
  value: number;
  className?: string;
  delay?: number;
}

export default function StatsCountUp({ value, className }: StatsCountUpProps) {
  return <span className={className}>{value.toLocaleString('ko-KR')}</span>;
}
