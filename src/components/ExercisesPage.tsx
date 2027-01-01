import { useMemo, useState } from 'react';
import type { DateRangeKey, WorkoutDay, WorkoutSession } from '../types/workout';
import {
  filterSessionsByRange,
  formatFullDate,
  formatSetsInline,
  formatWeight,
  getExerciseAnalytics,
} from '../utils/analytics';
import { ExerciseProgressChart, type ExerciseMetric } from './ExerciseProgressChart';

interface ExercisesPageProps {
  program: WorkoutDay[];
  sessions: WorkoutSession[];
  range: DateRangeKey;
}

export function ExercisesPage({ program, sessions, range }: ExercisesPageProps) {
  const [dayFilter, setDayFilter] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [metric, setMetric] = useState<ExerciseMetric>('maxWeight');

  const allExercises = useMemo(() => {
    return program.flatMap((day) =>
      day.groups.flatMap((group) =>
        group.exercises.map((ex) => ({
          ...ex,
          dayId: day.id,
          dayTitle: day.title,
          groupName: group.name,
        })),
      ),
    );
  }, [program]);

  const [selectedId, setSelectedId] = useState<string>(allExercises[0]?.id ?? '');
  const filteredSessions = useMemo(
    () => filterSessionsByRange(sessions, range),
    [sessions, range],
  );

  const visibleExercises = allExercises.filter((ex) => {
    const matchDay = dayFilter === 'all' || ex.dayId === dayFilter;
    const q = query.trim().toLowerCase();
    const matchQ =
      !q || ex.name.toLowerCase().includes(q) || ex.groupName.toLowerCase().includes(q);
    return matchDay && matchQ;
  });

  const activeEx =
    allExercises.find((e) => e.id === selectedId) ?? visibleExercises[0] ?? allExercises[0];
  const analytics = activeEx
    ? getExerciseAnalytics(filteredSessions, activeEx.id)
    : { points: [], prWeight: 0, pr1RM: 0, deltaWeight: null, suggestedNextWeight: null };

  return (
    <div className="grid-exercises">
      <section className="card" style={{ padding: 16 }}>
        <input
          className="input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Найти упражнение или группу..."
          aria-label="Поиск упражнения"
        />

        <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`range-btn ${dayFilter === 'all' ? 'active' : ''}`}
            onClick={() => setDayFilter('all')}
          >
            Все
          </button>
          {program.map((d) => (
            <button
              key={d.id}
              type="button"
              className={`range-btn ${dayFilter === d.id ? 'active' : ''}`}
              onClick={() => setDayFilter(d.id)}
            >
              {d.title}
            </button>
          ))}
        </div>

        <div className="ex-list">
          {visibleExercises.map((ex) => {
            const st = getExerciseAnalytics(filteredSessions, ex.id);
            const isSelected = activeEx?.id === ex.id;
            return (
              <button
                key={ex.id}
                type="button"
                className={`ex-list-item ${isSelected ? 'active' : ''}`}
                onClick={() => setSelectedId(ex.id)}
              >
                <div style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.3 }}>{ex.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span className="badge badge-muted">{ex.groupName}</span>
                  {st.prWeight > 0 && (
                    <span className="badge badge-blue num">PR {formatWeight(st.prWeight)} кг</span>
                  )}
                  {st.deltaWeight !== null && st.deltaWeight !== 0 && (
                    <span
                      className={`badge num ${st.deltaWeight > 0 ? 'badge-green' : 'badge-amber'}`}
                    >
                      {st.deltaWeight > 0 ? `+${formatWeight(st.deltaWeight)}` : formatWeight(st.deltaWeight)} кг
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {activeEx && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <section className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title" style={{ fontSize: 20 }}>
                  {activeEx.name}
                </h2>
                <div className="card-subtitle">
                  {activeEx.dayTitle} · {activeEx.groupName} · Цель: {activeEx.targetSets} ×{' '}
                  {activeEx.targetReps}
                </div>
              </div>

              <div className="range-group" role="tablist" aria-label="Метрика графика">
                <button
                  type="button"
                  role="tab"
                  aria-selected={metric === 'maxWeight'}
                  className={`range-btn ${metric === 'maxWeight' ? 'active' : ''}`}
                  onClick={() => setMetric('maxWeight')}
                >
                  Макс. вес
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={metric === 'estimated1RM'}
                  className={`range-btn ${metric === 'estimated1RM' ? 'active' : ''}`}
                  onClick={() => setMetric('estimated1RM')}
                >
                  1ПМ (Эпли)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={metric === 'totalVolume'}
                  className={`range-btn ${metric === 'totalVolume' ? 'active' : ''}`}
                  onClick={() => setMetric('totalVolume')}
                >
                  Тоннаж
                </button>
              </div>
            </div>

            <div className="kpi-grid" style={{ marginBottom: 18 }}>
              <div className="kpi-card" style={{ padding: 14 }}>
                <span className="kpi-top">Рекорд (PR)</span>
                <span className="kpi-value num" style={{ fontSize: 20 }}>
                  {analytics.prWeight > 0 ? `${formatWeight(analytics.prWeight)} кг` : '—'}
                </span>
              </div>
              <div className="kpi-card" style={{ padding: 14 }}>
                <span className="kpi-top">Лучший 1ПМ</span>
                <span className="kpi-value num" style={{ fontSize: 20, color: 'var(--amber)' }}>
                  {analytics.pr1RM > 0 ? `${formatWeight(analytics.pr1RM)} кг` : '—'}
                </span>
              </div>
              <div className="kpi-card" style={{ padding: 14 }}>
                <span className="kpi-top">Тренировок</span>
                <span className="kpi-value num" style={{ fontSize: 20 }}>
                  {analytics.points.length}
                </span>
              </div>
              <div className="kpi-card" style={{ padding: 14 }}>
                <span className="kpi-top">Следующая цель</span>
                <span className="kpi-value num" style={{ fontSize: 20, color: 'var(--green)' }}>
                  {analytics.suggestedNextWeight !== null
                    ? `${formatWeight(analytics.suggestedNextWeight)} кг`
                    : '—'}
                </span>
              </div>
            </div>

            <ExerciseProgressChart points={analytics.points} metric={metric} />
          </section>

          <section className="card">
            <div className="card-header">
              <h3 className="card-title" id="ex-history-caption">
                История подходов: {activeEx.name}
              </h3>
            </div>

            {analytics.points.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>
                Записей пока нет
              </div>
            ) : (
              <div
                tabIndex={0}
                role="region"
                aria-labelledby="ex-history-caption"
                className="table-wrapper"
              >
                <table className="data-table">
                  <caption>История подходов для {activeEx.name}</caption>
                  <thead>
                    <tr>
                      <th scope="col">Дата</th>
                      <th scope="col">Подходы (вес × повт.)</th>
                      <th scope="col">Макс. вес</th>
                      <th scope="col">1ПМ</th>
                      <th scope="col">Тоннаж</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...analytics.points].reverse().map((p) => (
                      <tr key={p.sessionId}>
                        <th scope="row" className="num">
                          {formatFullDate(p.date)}
                        </th>
                        <td data-label="Подходы" className="num">
                          {formatSetsInline(p.sets)}
                        </td>
                        <td data-label="Макс. вес" className="num" style={{ fontWeight: 600 }}>
                          {formatWeight(p.maxWeight)} кг
                        </td>
                        <td data-label="1ПМ" className="num" style={{ color: 'var(--amber)' }}>
                          {formatWeight(p.estimated1RM)} кг
                        </td>
                        <td data-label="Тоннаж" className="num">
                          {p.totalVolume.toLocaleString('ru-RU')} кг
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
