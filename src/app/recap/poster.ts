import { RECAP_YEAR, type RecapData } from '@/lib/recap';

export async function savePoster({ schedules, clips }: RecapData) {
  const globe = new Image(600, 550);
  globe.src = '/brand/recap-globe.svg';
  await Promise.all([globe.decode(), document.fonts.ready]);
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  ctx.fillStyle = '#111838';
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.drawImage(globe, 480, 10, 650, 596);
  ctx.fillStyle = '#d3fc64';
  ctx.font = '900 178px sans-serif';
  ctx.fillText(String(RECAP_YEAR), 62, 269);
  ctx.fillStyle = '#fff8dd';
  ctx.font = '900 69px sans-serif';
  ctx.fillText('지도동 RECAP', 72, 365);
  ctx.font = 'bold 32px sans-serif';
  ctx.fillText('우리가 함께한 한 해', 76, 440);

  const rows: [string, string][] = [];
  if (schedules?.total) {
    rows.push(
      ['방송 일정', `${schedules.total.toLocaleString('ko-KR')}건`],
      ['멤버 2인 이상 합방', `${schedules.together.toLocaleString('ko-KR')}회`],
      ['지도동 내전', `${schedules.battles.toLocaleString('ko-KR')}회`],
    );
  }
  if (clips?.total) {
    rows.push(['등록한 클립', `${clips.total.toLocaleString('ko-KR')}개`]);
    if (clips.votes) rows.push(['클립 누적 추천', `${clips.votes.toLocaleString('ko-KR')}표`]);
  }
  rows.forEach(([label, value], index) => {
    const y = 595 + (index * 580) / rows.length;
    ctx.fillStyle = '#48506a';
    ctx.fillRect(76, y, 928, 2);
    ctx.fillStyle = '#fff8dd';
    ctx.textAlign = 'left';
    ctx.font = 'bold 40px sans-serif';
    ctx.fillText(label, 76, y + 76);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#d3fc64';
    ctx.font = '900 56px sans-serif';
    ctx.fillText(value, 1004, y + 76);
  });
  ctx.font = 'bold 30px monospace';
  ctx.fillText('MAP-DYOA / RECAP', 1004, 1270);
  const link = document.createElement('a');
  link.download = `map-dyoa-${RECAP_YEAR}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
