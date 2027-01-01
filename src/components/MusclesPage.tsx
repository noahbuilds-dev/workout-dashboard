import { useState } from 'react';
import type { DateRangeKey, WorkoutDay, WorkoutSession } from '../types/workout';
import { filterSessionsByRange, getMuscleGroupDistribution } from '../utils/analytics';

interface MusclesPageProps {
  program: WorkoutDay[];
  sessions: WorkoutSession[];
  range: DateRangeKey;
}

export function MusclesPage({ program, sessions, range }: MusclesPageProps) {
  const [mode, setMode] = useState<'sets' | 'volume'>('sets');
  const filtered = filterSessionsByRange(sessions, range);
  const stats = getMuscleGroupDistribution(filtered, program);

  const sorted = [...stats].sort((a, b) =>
    mode === 'sets' ? b.sets - a.sets : b.volume - a.volume,
  );
  const maxVal = Math.max(1, ...sorted.map((s) => (mode === 'sets' ? s.sets : s.volume)));
  const totalSets = sorted.reduce((acc, s) => acc + s.sets, 0);
  const totalVol = sorted.reduce((acc, s) => acc + s.volume, 0);

  const topGroup = sorted[0];
  const lowGroup = [...sorted].reverse().find((s) => s.sets > 0) ?? sorted[sorted.length - 1];
  const getShare = (item: (typeof sorted)[number]) =>
    mode === 'sets'
      ? item.sharePercent
      : totalVol > 0
        ? Math.round((item.volume / totalVol) * 100)
        : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {totalSets > 0 && topGroup && lowGroup && (
        <section className="kpi-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
          <div className="kpi-card">
            <span className="kpi-top">Всего рабочих подходов</span>
            <span className="kpi-value num">{totalSets}</span>
            <span className="kpi-foot num">{totalVol.toLocaleString('ru-RU')} кг суммарно</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-top">Лидер нагрузки</span>
            <span className="kpi-value" style={{ fontSize: 22 }}>
              {topGroup.groupName}
            </span>
            <span className="kpi-foot num">
              {mode === 'sets'
                ? `${topGroup.sets} подх. (${getShare(topGroup)}%)`
                : `${topGroup.volume.toLocaleString('ru-RU')} кг (${getShare(topGroup)}%)`}
            </span>
          </div>
          <div className="kpi-card">
            <span className="kpi-top">Меньше всего объёма</span>
            <span className="kpi-value" style={{ fontSize: 22 }}>
              {lowGroup.groupName}
            </span>
            <span className="kpi-foot num">
              {mode === 'sets'
                ? `${lowGroup.sets} подх. (${getShare(lowGroup)}%)`
                : `${lowGroup.volume.toLocaleString('ru-RU')} кг (${getShare(lowGroup)}%)`}
            </span>
          </div>
        </section>
      )}

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Распределение нагрузки по группам мышц</h2>
            <div className="card-subtitle">
              Сравнение всех 9 мышечных групп за выбранный период
            </div>
          </div>

          <div className="range-group">
            <button
              type="button"
              className={`range-btn ${mode === 'sets' ? 'active' : ''}`}
              onClick={() => setMode('sets')}
            >
              Подходы
            </button>
            <button
              type="button"
              className={`range-btn ${mode === 'volume' ? 'active' : ''}`}
              onClick={() => setMode('volume')}
            >
              Тоннаж (кг)
            </button>
          </div>
        </div>

        {totalSets === 0 ? (
          <div style={{ padding: '28px 0', color: 'var(--text-muted)', fontSize: 14 }}>
            Нет данных за выбранный период.
          </div>
        ) : (
          <div>
            {sorted.map((item) => {
              const val = mode === 'sets' ? item.sets : item.volume;
              const pct = Math.round((val / maxVal) * 100);
              return (
                <div key={item.groupId} className="muscle-row">
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{item.groupName}</div>
                    <div className="num" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {getShare(item)}% от {mode === 'sets' ? 'подходов' : 'тоннажа'}
                    </div>
                  </div>
                  <div className="bar-track" style={{ height: 12 }}>
                    <div
                      className="bar-fill"
                      style={{
                        width: `${Math.max(3, pct)}%`,
                        background: mode === 'volume' ? 'var(--green)' : 'var(--accent)',
                      }}
                    />
                  </div>
                  <div className="num" style={{ textAlign: 'right', fontWeight: 600, fontSize: 14 }}>
                    {mode === 'sets'
                      ? `${item.sets} подх.`
                      : `${item.volume.toLocaleString('ru-RU')} кг`}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
