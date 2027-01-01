import { useState } from 'react';
import type { HeatmapCell } from '../types/workout';
import { formatFullDate } from '../utils/analytics';

interface ActivityHeatmapProps {
  cells: HeatmapCell[];
}

export function ActivityHeatmap({ cells }: ActivityHeatmapProps) {
  const [hovered, setHovered] = useState<HeatmapCell | null>(null);
  const activeDays = cells.filter((c) => c.sessionsCount > 0).length;

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 12,
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
          {hovered ? (
            <>
              <strong style={{ color: 'var(--text)' }}>
                {formatFullDate(hovered.date.toISOString())}
              </strong>{' '}
              —{' '}
              {hovered.sessionsCount > 0 ? (
                <span className="num">
                  {hovered.volume.toLocaleString('ru-RU')} кг ({hovered.sessionsCount} трен.)
                </span>
              ) : (
                'день отдыха'
              )}
            </>
          ) : (
            <>
              Активных дней за последние 16 недель:{' '}
              <strong className="num" style={{ color: 'var(--text)' }}>
                {activeDays}
              </strong>
            </>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--text-muted)' }}>
          <span>Меньше</span>
          <span className="heat-cell" />
          <span className="heat-cell l1" />
          <span className="heat-cell l2" />
          <span className="heat-cell l3" />
          <span className="heat-cell l4" />
          <span>Больше</span>
        </div>
      </div>

      <div className="heatmap-scroll">
        <div className="heatmap-grid" role="grid" aria-label="Календарь тренировок за 16 недель">
          {cells.map((cell) => (
            <button
              key={cell.dateKey}
              type="button"
              className={`heat-cell ${cell.level > 0 ? `l${cell.level}` : ''}`}
              aria-label={`${cell.dateKey}: ${cell.volume} кг`}
              onMouseEnter={() => setHovered(cell)}
              onFocus={() => setHovered(cell)}
              onMouseLeave={() => setHovered(null)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
