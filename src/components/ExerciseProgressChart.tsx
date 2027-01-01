import { useState } from 'react';
import type { ExercisePoint } from '../types/workout';
import { formatShortDate, formatWeight } from '../utils/analytics';

export type ExerciseMetric = 'maxWeight' | 'estimated1RM' | 'totalVolume';

interface ExerciseProgressChartProps {
  points: ExercisePoint[];
  metric: ExerciseMetric;
}

export function ExerciseProgressChart({ points, metric }: ExerciseProgressChartProps) {
  const [selectedIdx, setSelectedIdx] = useState<number>(Math.max(0, points.length - 1));

  if (points.length === 0) {
    return (
      <div style={{ padding: '40px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
        По этому упражнению пока нет записей за выбранный период.
      </div>
    );
  }

  const safeIdx = Math.min(selectedIdx, points.length - 1);
  const getVal = (p: ExercisePoint) =>
    metric === 'maxWeight'
      ? p.maxWeight
      : metric === 'estimated1RM'
        ? p.estimated1RM
        : p.totalVolume;

  const values = points.map(getVal);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const span = maxVal - minVal || Math.max(maxVal * 0.2, 5);
  const yMin = Math.max(0, minVal - span * 0.18);
  const yMax = maxVal + span * 0.15;

  const width = 620;
  const height = 220;
  const padL = 52;
  const padR = 20;
  const padT = 18;
  const padB = 30;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const strokeColor =
    metric === 'estimated1RM'
      ? 'var(--amber)'
      : metric === 'totalVolume'
        ? 'var(--green)'
        : 'var(--accent)';

  const coords = points.map((p, idx) => {
    const val = getVal(p);
    const x =
      points.length === 1
        ? padL + plotW / 2
        : padL + (idx / (points.length - 1)) * plotW;
    const y = padT + plotH - ((val - yMin) / (yMax - yMin || 1)) * plotH;
    return { x, y, val, p };
  });

  const linePath = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    coords.length > 1
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(
          1,
        )} L ${coords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
      : '';

  const yTicks = [yMin, (yMin + yMax) / 2, yMax];
  const active = coords[safeIdx];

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
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
            <span className="num" style={{ fontSize: 24, fontWeight: 700, color: strokeColor }}>
              {formatWeight(active.val)} кг
            </span>
            <span className="num" style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              лучший подход: {formatWeight(active.p.bestSet.weight)}×{active.p.bestSet.reps}
            </span>
          </div>
          <span className="num" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {formatShortDate(active.p.date)}
          </span>
        </div>
      )}

      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: '100%', height: 'auto', display: 'block' }}
        role="img"
        aria-label="График прогресса упражнения"
      >
        <defs>
          <linearGradient id="exAreaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.25" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {yTicks.map((tick, idx) => {
          const y = padT + plotH - ((tick - yMin) / (yMax - yMin || 1)) * plotH;
          return (
            <g key={idx}>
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
                {Math.round(tick)}
              </text>
            </g>
          );
        })}

        {areaPath && <path d={areaPath} fill="url(#exAreaFill)" />}
        {coords.length > 1 && (
          <path
            d={linePath}
            fill="none"
            stroke={strokeColor}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {coords.map((c, idx) => {
          const isSelected = idx === safeIdx;
          const showLabel =
            points.length <= 7 || idx === 0 || idx === points.length - 1 || idx === safeIdx;
          return (
            <g
              key={c.p.sessionId}
              style={{ cursor: 'pointer' }}
              onMouseEnter={() => setSelectedIdx(idx)}
              onClick={() => setSelectedIdx(idx)}
            >
              <circle cx={c.x} cy={c.y} r={14} fill="transparent" />
              <circle
                cx={c.x}
                cy={c.y}
                r={isSelected ? 5.5 : 3.5}
                fill={isSelected ? strokeColor : 'var(--surface)'}
                stroke={strokeColor}
                strokeWidth="2.4"
              />
              {showLabel && (
                <text
                  x={c.x}
                  y={height - 8}
                  textAnchor="middle"
                  fontSize="10"
                  fill={isSelected ? 'var(--text)' : 'var(--text-muted)'}
                  fontWeight={isSelected ? '700' : '400'}
                >
                  {formatShortDate(c.p.date)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
