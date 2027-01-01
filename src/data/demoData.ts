import type { WorkoutDay, WorkoutSession } from '../types/workout';

const BASE_WEIGHTS: Record<string, { start: number; step: number }> = {
  'ex-bench-press': { start: 65, step: 2.5 },
  'ex-incline-db-press': { start: 22, step: 1 },
  'ex-pec-deck': { start: 45, step: 2.5 },
  'ex-scott-curl': { start: 27.5, step: 1.25 },
  'ex-incline-db-curl': { start: 12, step: 0.5 },
  'ex-seated-db-press': { start: 20, step: 1 },
  'ex-lateral-raise': { start: 10, step: 0.5 },
  'ex-behind-back-row': { start: 40, step: 2.5 },
  'ex-reverse-pec-deck': { start: 35, step: 2.5 },
  'ex-deadlift': { start: 100, step: 2.5 },
  'ex-lying-leg-curl': { start: 40, step: 2.5 },
  'ex-hip-thrust': { start: 80, step: 5 },
  'ex-weighted-pullups': { start: 10, step: 1.25 },
  'ex-lever-row': { start: 55, step: 2.5 },
  'ex-seated-cable-row-waist': { start: 50, step: 2.5 },
  'ex-db-shrugs': { start: 28, step: 2 },
  'ex-incline-trap-row': { start: 18, step: 1 },
  'ex-seated-cable-row-chest': { start: 45, step: 2.5 },
  'ex-barbell-squat': { start: 85, step: 2.5 },
  'ex-leg-press': { start: 140, step: 5 },
  'ex-leg-extension': { start: 50, step: 2.5 },
  'ex-weighted-dips': { start: 12.5, step: 1.25 },
  'ex-french-press': { start: 25, step: 1.25 },
  'ex-cable-pushdown': { start: 30, step: 2.5 },
  'ex-wrist-curls': { start: 20, step: 1.25 },
  'ex-barbell-rollout': { start: 30, step: 2.5 },
};

function roundToHalf(val: number): number {
  return Math.round(val * 2) / 2;
}

/**
 * Generates 12 weeks (36 workouts) of realistic strength training data
 * with progressive overload and a deload week in week 7.
 */
export function generateDemoSessions(
  program: WorkoutDay[],
  anchorDate: Date = new Date(),
): WorkoutSession[] {
  const sessions: WorkoutSession[] = [];
  const totalWeeks = 12;
  const trainingOffsets = [0, 2, 4]; // Mon, Wed, Fri

  const endMonday = new Date(anchorDate);
  const dayOfWeek = (endMonday.getDay() + 6) % 7;
  endMonday.setDate(endMonday.getDate() - dayOfWeek);
  endMonday.setHours(18, 30, 0, 0);

  for (let week = 0; week < totalWeeks; week++) {
    const isDeload = week === 6;
    const progressStep = week < 6 ? week : week - 1;

    for (let slot = 0; slot < Math.min(3, program.length); slot++) {
      const day = program[slot];
      const sessionDate = new Date(endMonday);
      sessionDate.setDate(
        endMonday.getDate() - (totalWeeks - 1 - week) * 7 + trainingOffsets[slot],
      );
      if (sessionDate.getTime() > anchorDate.getTime()) continue;

      const startedAt = sessionDate.toISOString();
      const completedDate = new Date(sessionDate.getTime() + 65 * 60 * 1000);
      const completedAt = completedDate.toISOString();

      const entries = day.groups.flatMap((group) =>
        group.exercises.map((ex) => {
          const cfg = BASE_WEIGHTS[ex.id] ?? { start: 30, step: 2.5 };
          const rawWeight = cfg.start + Math.floor(progressStep * 0.65) * cfg.step;
          const workWeight = roundToHalf(isDeload ? rawWeight * 0.85 : rawWeight);
          const setsCount = Math.max(1, ex.targetSets);

          const sets = Array.from({ length: setsCount }, (_, idx) => {
            const setWeight =
              idx === 0 && setsCount >= 3
                ? roundToHalf(workWeight * 0.92)
                : workWeight;
            const reps = isDeload
              ? 10
              : Math.max(8, 12 - idx - ((week + idx) % 2 === 0 ? 0 : 1));

            return {
              id: `demo-set-${week}-${slot}-${ex.id}-${idx}`,
              weight: setWeight,
              reps,
              completed: true,
            };
          });

          return {
            exerciseId: ex.id,
            exerciseName: ex.name,
            sets,
          };
        }),
      );

      sessions.push({
        id: `demo-sess-${week}-${slot}`,
        dayId: day.id,
        dayTitle: day.title,
        startedAt,
        completedAt,
        entries,
      });
    }
  }

  return sessions.sort((a, b) =>
    (b.completedAt ?? b.startedAt).localeCompare(a.completedAt ?? a.startedAt),
  );
}
