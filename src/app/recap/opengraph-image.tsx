import { ImageResponse } from 'next/og';
import { RECAP_YEAR } from '@/lib/recap';

export const runtime = 'edge';
export const alt = `${RECAP_YEAR} 지도동 리캡`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function RecapOgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 72,
          background: '#111838',
          color: '#fff8dd',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            fontSize: 28,
            fontWeight: 700,
            letterSpacing: 4,
            color: '#d3fc64',
          }}
        >
          MAP-DYOA / {RECAP_YEAR}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div
            style={{
              display: 'flex',
              fontSize: 108,
              fontWeight: 900,
              lineHeight: 0.95,
              color: '#d3fc64',
              letterSpacing: -4,
            }}
          >
            {RECAP_YEAR}
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 64,
              fontWeight: 900,
              letterSpacing: -2,
            }}
          >
            지도동 RECAP
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 28,
              fontWeight: 600,
              color: 'rgba(255, 248, 221, 0.82)',
            }}
          >
            올해의 방송 일정부터 팬들이 고른 명장면까지
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: 22,
            fontWeight: 600,
            color: 'rgba(211, 252, 100, 0.8)',
          }}
        >
          map-doya.site/recap
        </div>
      </div>
    ),
    { ...size },
  );
}
