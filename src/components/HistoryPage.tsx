import { Fragment, useState } from 'react';
import type { DateRangeKey, WorkoutDay, WorkoutSession } from '../types/workout';
import {
  filterSessionsByRange,
  formatFullDate,
  formatSetsInline,
  getSessionStats,
  isValidSet,
} from '../utils/analytics';

interface HistoryPageProps {
  program: WorkoutDay[];
  sessions: WorkoutSession[];
  range: DateRangeKey;
}

export function HistoryPage({ program, sessions, range }: HistoryPageProps) {
  const [dayFilter, setDayFilter] = useState<string>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = filterSessionsByRange(sessions, range)
    .filter((s) => dayFilter === 'all' || s.dayId === dayFilter)
    .sort((a, b) => (b.completedAt ?? b.startedAt).localeCompare(a.completedAt ?? a.startedAt));

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title" id="workout-log-caption">
            Журнал тренировок
          </h2>
          <div className="card-subtitle">
            Нажмите на строку, чтобы раскрыть подходы и веса · Найдено: {filtered.length}
          </div>
        </div>

        <div className="range-group">
          <button
            type="button"
            className={`range-btn ${dayFilter === 'all' ? 'active' : ''}`}
            onClick={() => setDayFilter('all')}
          >
            Все дни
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
      </div>

      {filtered.length === 0 ? (
        <div style={{ padding: '32px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
          Нет тренировок по выбранным фильтрам.
        </div>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="workout-log-caption"
          className="table-wrapper"
        >
          <table className="data-table">
            <caption>Журнал завершённых тренировок</caption>
            <thead>
              <tr>
                <th scope="col">Дата</th>
                <th scope="col">День программы</th>
                <th scope="col">Упражнений</th>
                <th scope="col">Подходов</th>
                <th scope="col">Тоннаж</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => {
                const st = getSessionStats(s);
                const isOpen = expandedId === s.id;
                return (
                  <Fragment key={s.id}>
                    <tr
                      className="clickable"
                      onClick={() => setExpandedId(isOpen ? null : s.id)}
                    >
                      <th scope="row" className="num">
                        {formatFullDate(s.completedAt ?? s.startedAt)}
                      </th>
                      <td data-label="День">
                        <span className="badge badge-blue">{s.dayTitle}</span>
                      </td>
                      <td data-label="Упражнений" className="num">
                        {st.exercises}
                      </td>
                      <td data-label="Подходов" className="num">
                        {st.sets}
                      </td>
                      <td data-label="Тоннаж" className="num" style={{ fontWeight: 700 }}>
                        {st.volume.toLocaleString('ru-RU')} кг
                      </td>
                    </tr>

                    {isOpen && (
                      <tr>
                        <td colSpan={5} style={{ background: 'var(--surface-2)', padding: 16 }}>
                          <div
                            style={{
                              display: 'grid',
                              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                              gap: 10,
                            }}
                          >
                            {s.entries
                              .filter((e) => e.sets.some(isValidSet))
                              .map((entry) => (
                                <div
                                  key={entry.exerciseId}
                                  style={{
                                    background: 'var(--surface)',
                                    border: '1px solid var(--border)',
                                    borderRadius: 'var(--radius-sm)',
                                    padding: '10px 12px',
                                  }}
                                >
                                  <div style={{ fontWeight: 600, fontSize: 13 }}>
                                    {entry.exerciseName}
                                  </div>
                                  <div
                                    className="num"
                                    style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}
                                  >
                                    {formatSetsInline(entry.sets)}
                                  </div>
                                </div>
                              ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
