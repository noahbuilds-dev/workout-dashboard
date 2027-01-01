import type { DateRangeKey, WorkoutDay, WorkoutSession } from '../types/workout';
import {
  filterSessionsByRange,
  formatShortDate,
  getActivityHeatmap,
  getDashboardKPIs,
  getMuscleGroupDistribution,
  getSessionStats,
  getVolumeTrend,
} from '../utils/analytics';
import { ActivityHeatmap } from './ActivityHeatmap';
import { VolumeChart } from './VolumeChart';
import { SparkleIcon, UploadIcon } from './Icons';

interface OverviewPageProps {
  program: WorkoutDay[];
  sessions: WorkoutSession[];
  range: DateRangeKey;
  onLoadDemo: () => void;
  onTriggerImport: () => void;
  onOpenMuscles: () => void;
  onOpenHistory: () => void;
}

export function OverviewPage({
  program,
  sessions,
  range,
  onLoadDemo,
  onTriggerImport,
  onOpenMuscles,
  onOpenHistory,
}: OverviewPageProps) {
  const filtered = filterSessionsByRange(sessions, range);
  const kpis = getDashboardKPIs(sessions, range);
  const volumePoints = getVolumeTrend(filtered);
  const heatmapCells = getActivityHeatmap(sessions, 16);
  const topMuscles = getMuscleGroupDistribution(filtered, program).slice(0, 5);
  const recentSessions = [...filtered]
    .sort((a, b) => (b.completedAt ?? b.startedAt).localeCompare(a.completedAt ?? a.startedAt))
    .slice(0, 5);

  return (
    <>
      {sessions.length === 0 && (
        <section className="dropzone">
          <div>
            <h2 className="card-title" style={{ fontSize: 18 }}>
              Загрузите бэкап с iPhone или посмотрите на демо-данных
            </h2>
            <p className="card-subtitle" style={{ marginTop: 6, maxWidth: 580 }}>
              Перетащите файл <code className="num">workouts-backup-*.json</code> сюда из Telegram,
              Google Диска или Файлов — либо включите реалистичную историю за 3 месяца, чтобы
              проверить все графики и аналитику.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary" onClick={onTriggerImport}>
              <UploadIcon /> Загрузить .json
            </button>
            <button type="button" className="btn btn-secondary" onClick={onLoadDemo}>
              <SparkleIcon /> Демо-данные (3 мес.)
            </button>
          </div>
        </section>
      )}

      <section className="kpi-grid" aria-label="Ключевые показатели">
        <div className="kpi-card">
          <div className="kpi-top">
            <span>Общий тоннаж</span>
            {kpis.volumeDeltaPct !== null && (
              <span className={`badge ${kpis.volumeDeltaPct >= 0 ? 'badge-green' : 'badge-amber'} num`}>
                {kpis.volumeDeltaPct >= 0 ? `+${kpis.volumeDeltaPct}%` : `${kpis.volumeDeltaPct}%`}
              </span>
            )}
          </div>
          <div className="kpi-value num">
            {kpis.totalVolume >= 1000
              ? `${(kpis.totalVolume / 1000).toFixed(1)} т`
              : `${kpis.totalVolume} кг`}
          </div>
          <div className="kpi-foot num">
            {kpis.totalVolume.toLocaleString('ru-RU')} кг · {kpis.totalSets} подходов
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Тренировки</span>
            {kpis.streakWeeks > 0 && (
              <span className="badge badge-blue num">{kpis.streakWeeks} нед. подряд</span>
            )}
          </div>
          <div className="kpi-value num">{kpis.sessionsCount}</div>
          <div className="kpi-foot">за выбранный период</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Личные рекорды (PR)</span>
            <span className="badge badge-green">Веса</span>
          </div>
          <div className="kpi-value num">{kpis.prsInPeriod}</div>
          <div className="kpi-foot">новых максимумов по весу</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Средний тоннаж</span>
            <span className="badge badge-muted">За сессию</span>
          </div>
          <div className="kpi-value num">{kpis.avgVolume.toLocaleString('ru-RU')} кг</div>
          <div className="kpi-foot">в среднем на тренировку</div>
        </div>
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Регулярность тренировок</h2>
            <div className="card-subtitle">Интенсивность по дням (тоннаж за тренировку)</div>
          </div>
        </div>
        <ActivityHeatmap cells={heatmapCells} />
      </section>

      <div className="grid-2">
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Динамика тоннажа</h2>
              <div className="card-subtitle">Объём по каждой тренировке и скользящий тренд</div>
            </div>
          </div>
          <VolumeChart points={volumePoints} />
        </section>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <section className="card">
            <div className="card-header">
              <h2 className="card-title">Топ групп мышц</h2>
              <button type="button" className="btn btn-ghost btn-sm" onClick={onOpenMuscles}>
                Все 9 групп
              </button>
            </div>
            {topMuscles.every((m) => m.sets === 0) ? (
              <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>Нет данных за период</div>
            ) : (
              <div>
                {topMuscles.map((m) => (
                  <div
                    key={m.groupId}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '115px minmax(0, 1fr) 72px',
                      alignItems: 'center',
                      gap: 10,
                      padding: '7px 0',
                    }}
                  >
                    <span style={{ fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {m.groupName}
                    </span>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${Math.max(4, m.sharePercent * 3)}%` }} />
                    </div>
                    <span className="num" style={{ fontSize: 12, textAlign: 'right', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {m.sets} подх.
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card">
            <div className="card-header">
              <h2 className="card-title">Последние тренировки</h2>
              <button type="button" className="btn btn-ghost btn-sm" onClick={onOpenHistory}>
                Весь журнал
              </button>
            </div>
            {recentSessions.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>Пока нет завершённых тренировок</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {recentSessions.map((s) => {
                  const st = getSessionStats(s);
                  return (
                    <div
                      key={s.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '8px 10px',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--surface-2)',
                        fontSize: 13,
                      }}
                    >
                      <div>
                        <strong>{s.dayTitle}</strong>{' '}
                        <span style={{ color: 'var(--text-muted)' }}>
                          · {formatShortDate(s.completedAt ?? s.startedAt)}
                        </span>
                      </div>
                      <span className="num" style={{ fontWeight: 600 }}>
                        {st.volume.toLocaleString('ru-RU')} кг
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
