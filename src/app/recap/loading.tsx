import { Compass } from 'lucide-react';
import styles from './recap.module.css';

export default function Loading() {
  return (
    <div className={styles.story} role="status">
      <div className="m-auto flex flex-col items-center gap-4 font-bold">
        <Compass className="size-12 text-[#d3fc64] motion-safe:animate-spin" />
        한 해의 기록을 모으고 있어요
      </div>
    </div>
  );
}
