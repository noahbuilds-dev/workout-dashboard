import { useState } from 'react';
import { formatShortDate } from '../utils/analytics';

interface VolumePoint {
  id: string;
  date: string;
  dayTitle: string;
  volume: number;
  sets: number;
}

interface VolumeChartProps {
  points: VolumePoint[];
}

export function VolumeChart({ points }: VolumeChartProps) {
  const [activeIdx, setActiveIdx] = useState<number>(Math.max(0, points.length - 1));

  if (points.length === 0) {
    return (
      <div style={{ padding: '36px 12px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
        Нет тренировок за выбранный период. Загрузите файл бэкапа или включите демо-данные.
      </div>
    );
  }

  const safeIdx = Math.min(activeIdx, points.length - 1);
  const width = 640;
  const height = 220;
  const padL = 52;
  const padR = 16;
  const padT = 18;
  const padB = 30;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const maxVol = Math.max(100, ...points.map((p) => p.volume)) * 1.1;
  const barGap = 6;
  const barW = Math.max(6, Math.min(28, (plotW - barGap * (points.length - 1)) / points.length));
  const stepX = points.length > 1 ? (plotW - barW) / (points.length - 1) : 0;

  // 3-point moving average trend line
  const trendCoords = points.map((p, idx) => {
    const slice = points.slice(Math.max(0, idx - 2), idx + 1);
    const avg = slice.reduce((s, item) => s + item.volume, 0) / slice.length;
    const x = points.length === 1 ? padL + plotW / 2 : padL + idx * stepX + barW / 2;
    const y = padT + plotH - (avg / maxVol) * plotH;
    return { x, y, avg, p };
  });

  const trendPath = trendCoords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');

  const yTicks = [0, maxVol * 0.5, maxVol];
  const active = points[safeIdx];

  return (
    <div>
      {active && (
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            marginBottom: 10,
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
            <span className="num" style={{ fontSize: 22, fontWeight: 700, color: 'var(--accent)' }}>
              {active.volume.toLocaleString('ru-RU')} кг
            </span>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              {active.dayTitle} · {active.sets} подх.
            </span>
          </div>
          <span className="num" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {formatShortDate(active.date)}
          </span>
        </div>
      )}

      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: '100%', height: 'auto', display: 'block' }}
        role="img"
        aria-label="График тоннажа по тренировкам"
      >
        {yTicks.map((tick, i) => {
          const y = padT + plotH - (tick / maxVol) * plotH;
          return (
            <g key={i}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="var(--border)"
                strokeDasharray="3 3"
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="var(--text-muted)"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {tick >= 1000 ? `${(tick / 1000).toFixed(1)}т` : Math.round(tick)}
              </text>
            </g>
          );
        })}

        {points.map((p, idx) => {
          const x = points.length === 1 ? padL + (plotW - barW) / 2 : padL + idx * stepX;
          const barH = Math.max(3, (p.volume / maxVol) * plotH);
          const y = padT + plotH - barH;
          const isSelected = idx === safeIdx;
          const showLabel =
            points.length <= 8 ||
            idx === 0 ||
            idx === points.length - 1 ||
            idx === safeIdx;

          return (
            <g
              key={p.id}
              style={{ cursor: 'pointer' }}
              onMouseEnter={() => setActiveIdx(idx)}
              onClick={() => setActiveIdx(idx)}
            >
              <rect
                x={x}
                y={y}
                width={barW}
                height={barH}
                rx={4}
                fill={isSelected ? 'var(--accent)' : 'var(--accent-soft)'}
                stroke={isSelected ? 'var(--accent)' : 'transparent'}
              />
              {showLabel && (
                <text
                  x={x + barW / 2}
                  y={height - 8}
                  textAnchor="middle"
                  fontSize="10"
                  fill={isSelected ? 'var(--text)' : 'var(--text-muted)'}
                  fontWeight={isSelected ? '700' : '400'}
                >
                  {formatShortDate(p.date)}
                </text>
              )}
            </g>
          );
        })}

        {trendCoords.length > 1 && (
          <path
            d={trendPath}
            fill="none"
            stroke="var(--amber)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ pointerEvents: 'none' }}
          />
        )}
      </svg>

      <div style={{ display: 'flex', gap: 16, marginTop: 8, fontSize: 12, color: 'var(--text-muted)' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: 2, background: 'var(--accent)', display: 'inline-block' }} />
          Тоннаж тренировки
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 14, height: 2.5, background: 'var(--amber)', display: 'inline-block' }} />
          Скользящий тренд (3 трен.)
        </span>
      </div>
    </div>
  );
}
