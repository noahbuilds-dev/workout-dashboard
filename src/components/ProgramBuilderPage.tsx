import type { WorkoutDay } from '../types/workout';
import { generateId } from '../utils/analytics';
import { DownloadIcon } from './Icons';

interface ProgramBuilderPageProps {
  program: WorkoutDay[];
  onChangeProgram: (next: WorkoutDay[]) => void;
  onExportJson: () => void;
}

export function ProgramBuilderPage({
  program,
  onChangeProgram,
  onExportJson,
}: ProgramBuilderPageProps) {
  const updateExercise = (
    dayId: string,
    groupId: string,
    exId: string,
    patch: { name?: string; targetSets?: number; targetReps?: string },
  ) => {
    onChangeProgram(
      program.map((d) =>
        d.id !== dayId
          ? d
          : {
              ...d,
              groups: d.groups.map((g) =>
                g.id !== groupId
                  ? g
                  : {
                      ...g,
                      exercises: g.exercises.map((ex) =>
                        ex.id === exId ? { ...ex, ...patch } : ex,
                      ),
                    },
              ),
            },
      ),
    );
  };

  const addExercise = (dayId: string, groupId: string) => {
    onChangeProgram(
      program.map((d) =>
        d.id !== dayId
          ? d
          : {
              ...d,
              groups: d.groups.map((g) =>
                g.id !== groupId
                  ? g
                  : {
                      ...g,
                      exercises: [
                        ...g.exercises,
                        {
                          id: generateId('ex'),
                          name: 'Новое упражнение',
                          targetSets: 3,
                          targetReps: '10–12',
                        },
                      ],
                    },
              ),
            },
      ),
    );
  };

  const deleteExercise = (dayId: string, groupId: string, exId: string) => {
    onChangeProgram(
      program.map((d) =>
        d.id !== dayId
          ? d
          : {
              ...d,
              groups: d.groups.map((g) =>
                g.id !== groupId
                  ? g
                  : { ...g, exercises: g.exercises.filter((ex) => ex.id !== exId) },
              ),
            },
      ),
    );
  };

  const addGroup = (dayId: string) => {
    const name = window.prompt('Название новой группы мышц:');
    if (!name?.trim()) return;
    onChangeProgram(
      program.map((d) =>
        d.id !== dayId
          ? d
          : {
              ...d,
              groups: [...d.groups, { id: generateId('grp'), name: name.trim(), exercises: [] }],
            },
      ),
    );
  };

  const addDay = () => {
    const title = window.prompt('Название нового дня:', `День ${program.length + 1}`);
    if (!title?.trim()) return;
    onChangeProgram([...program, { id: generateId('day'), title: title.trim(), groups: [] }]);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <section className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <h2 className="card-title">Редактор тренировочной программы</h2>
          <div className="card-subtitle">
            Отредактируйте упражнения, подходы и повторения на большом экране, затем выгрузите{' '}
            <code className="num">.json</code> обратно в приложение на iPhone.
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="btn btn-secondary" onClick={addDay}>
            + Добавить день
          </button>
          <button type="button" className="btn btn-primary" onClick={onExportJson}>
            <DownloadIcon /> Выгрузить .json для iPhone
          </button>
        </div>
      </section>

      <div className="builder-day-grid">
        {program.map((day) => (
          <section key={day.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <input
                className="input"
                style={{ fontWeight: 700, fontSize: 16 }}
                value={day.title}
                aria-label="Название дня"
                onChange={(e) =>
                  onChangeProgram(
                    program.map((d) => (d.id === day.id ? { ...d, title: e.target.value } : d)),
                  )
                }
              />
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => addGroup(day.id)}
              >
                + Группа
              </button>
            </div>

            {day.groups.map((group) => (
              <div
                key={group.id}
                style={{
                  borderTop: '1px solid var(--border)',
                  paddingTop: 12,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 8,
                  }}
                >
                  <strong style={{ fontSize: 13, color: 'var(--text-muted)' }}>{group.name}</strong>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => addExercise(day.id, group.id)}
                  >
                    + Упражнение
                  </button>
                </div>

                {group.exercises.map((ex) => (
                  <div key={ex.id} className="builder-ex-row">
                    <input
                      className="input"
                      value={ex.name}
                      aria-label="Название упражнения"
                      onChange={(e) =>
                        updateExercise(day.id, group.id, ex.id, { name: e.target.value })
                      }
                    />
                    <input
                      className="input num"
                      type="number"
                      min={1}
                      max={20}
                      value={ex.targetSets}
                      aria-label="Подходов"
                      title="Подходов"
                      onChange={(e) =>
                        updateExercise(day.id, group.id, ex.id, {
                          targetSets: Math.max(1, parseInt(e.target.value, 10) || 1),
                        })
                      }
                    />
                    <input
                      className="input num"
                      value={ex.targetReps}
                      aria-label="Повторений"
                      title="Повторений"
                      onChange={(e) =>
                        updateExercise(day.id, group.id, ex.id, { targetReps: e.target.value })
                      }
                    />
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      style={{ minHeight: 34, padding: 0 }}
                      aria-label={`Удалить ${ex.name}`}
                      onClick={() => deleteExercise(day.id, group.id, ex.id)}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
