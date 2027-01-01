import type {
  BackupFilePayload,
  DateRangeKey,
  ExercisePoint,
  HeatmapCell,
  MuscleStat,
  SetLog,
  WorkoutDay,
  WorkoutSession,
} from '../types/workout';

export function generateId(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function isValidSet(set: SetLog): boolean {
  return (
    typeof set.weight === 'number' &&
    !Number.isNaN(set.weight) &&
    set.weight >= 0 &&
    typeof set.reps === 'number' &&
    !Number.isNaN(set.reps) &&
    set.reps > 0
  );
}

/** Epley formula for estimated 1-Rep Max */
export function estimate1RM(weight: number, reps: number): number {
  if (weight <= 0 || reps <= 0) return 0;
  if (reps === 1) return Math.round(weight * 10) / 10;
  return Math.round(weight * (1 + reps / 30) * 10) / 10;
}

export function getRangeDays(range: DateRangeKey): number | null {
  switch (range) {
    case '1m':
      return 30;
    case '3m':
      return 90;
    case '6m':
      return 180;
    case '1y':
      return 365;
    case 'all':
      return null;
  }
}

export function filterSessionsByRange(
  sessions: WorkoutSession[],
  range: DateRangeKey,
  nowMs: number = Date.now(),
): WorkoutSession[] {
  const completed = sessions.filter((s) => Boolean(s.completedAt));
  const days = getRangeDays(range);
  if (days === null) return completed;

  const cutoff = nowMs - days * 24 * 60 * 60 * 1000;
  return completed.filter((s) => Date.parse(s.completedAt ?? s.startedAt) >= cutoff);
}

export function getSessionStats(session: WorkoutSession): {
  volume: number;
  sets: number;
  exercises: number;
} {
  let volume = 0;
  let sets = 0;
  let exercises = 0;

  for (const entry of session.entries) {
    const valid = entry.sets.filter(isValidSet);
    if (valid.length > 0) {
      exercises += 1;
      sets += valid.length;
      for (const s of valid) {
        volume += (s.weight ?? 0) * (s.reps ?? 0);
      }
    }
  }

  return { volume: Math.round(volume), sets, exercises };
}

export function getDashboardKPIs(
  allSessions: WorkoutSession[],
  range: DateRangeKey,
  nowMs: number = Date.now(),
) {
  const current = filterSessionsByRange(allSessions, range, nowMs);
  const totalVolume = current.reduce((sum, s) => sum + getSessionStats(s).volume, 0);
  const totalSets = current.reduce((sum, s) => sum + getSessionStats(s).sets, 0);
  const sessionsCount = current.length;
  const avgVolume = sessionsCount > 0 ? Math.round(totalVolume / sessionsCount) : 0;

  // Previous period delta
  let volumeDeltaPct: number | null = null;
  const days = getRangeDays(range);
  if (days !== null) {
    const startCurr = nowMs - days * 86400000;
    const startPrev = startCurr - days * 86400000;
    const prevSessions = allSessions.filter((s) => {
      if (!s.completedAt) return false;
      const t = Date.parse(s.completedAt);
      return t >= startPrev && t < startCurr;
    });
    const prevVolume = prevSessions.reduce((sum, s) => sum + getSessionStats(s).volume, 0);
    if (prevVolume > 0) {
      volumeDeltaPct = Math.round(((totalVolume - prevVolume) / prevVolume) * 100);
    }
  }

  // Count distinct PRs achieved across exercises in current range
  const prByExercise = new Map<string, number>();
  const chronological = [...allSessions]
    .filter((s) => Boolean(s.completedAt))
    .sort((a, b) => (a.completedAt ?? a.startedAt).localeCompare(b.completedAt ?? b.startedAt));
  const rangeIds = new Set(current.map((s) => s.id));
  let prsInPeriod = 0;

  for (const s of chronological) {
    for (const entry of s.entries) {
      const valid = entry.sets.filter(isValidSet);
      if (valid.length === 0) continue;
      const sessionMax = Math.max(...valid.map((v) => v.weight ?? 0));
      const prevMax = prByExercise.get(entry.exerciseId) ?? 0;
      if (sessionMax > prevMax) {
        if (prevMax > 0 && rangeIds.has(s.id)) {
          prsInPeriod += 1;
        }
        prByExercise.set(entry.exerciseId, sessionMax);
      }
    }
  }

  // Weekly streak (consecutive ISO weeks with >= 1 session)
  const weekKeys = new Set<string>();
  for (const s of allSessions) {
    if (!s.completedAt) continue;
    weekKeys.add(getISOWeekKey(new Date(s.completedAt)));
  }
  let streakWeeks = 0;
  const cursor = new Date(nowMs);
  if (!weekKeys.has(getISOWeekKey(cursor))) {
    cursor.setDate(cursor.getDate() - 7);
  }
  while (weekKeys.has(getISOWeekKey(cursor))) {
    streakWeeks += 1;
    cursor.setDate(cursor.getDate() - 7);
  }

  return {
    totalVolume,
    totalSets,
    sessionsCount,
    avgVolume,
    volumeDeltaPct,
    prsInPeriod,
    streakWeeks,
  };
}

function getISOWeekKey(date: Date): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${weekNo}`;
}

export function getVolumeTrend(sessions: WorkoutSession[]) {
  return [...sessions]
    .filter((s) => Boolean(s.completedAt))
    .sort((a, b) => (a.completedAt ?? a.startedAt).localeCompare(b.completedAt ?? b.startedAt))
    .map((s) => {
      const stats = getSessionStats(s);
      return {
        id: s.id,
        date: s.completedAt ?? s.startedAt,
        dayTitle: s.dayTitle,
        volume: stats.volume,
        sets: stats.sets,
      };
    });
}

export function getExerciseAnalytics(
  sessions: WorkoutSession[],
  exerciseId: string,
): {
  points: ExercisePoint[];
  prWeight: number;
  pr1RM: number;
  deltaWeight: number | null;
  suggestedNextWeight: number | null;
} {
  const chronological = [...sessions]
    .filter((s) => Boolean(s.completedAt))
    .sort((a, b) => (a.completedAt ?? a.startedAt).localeCompare(b.completedAt ?? b.startedAt));

  const points: ExercisePoint[] = [];

  for (const s of chronological) {
    const entry = s.entries.find((e) => e.exerciseId === exerciseId);
    if (!entry) continue;
    const valid = entry.sets.filter(isValidSet);
    if (valid.length === 0) continue;

    let maxWeight = 0;
    let best1RM = 0;
    let totalVolume = 0;
    let bestSet = { weight: 0, reps: 0 };

    for (const set of valid) {
      const w = set.weight ?? 0;
      const r = set.reps ?? 0;
      totalVolume += w * r;
      const orm = estimate1RM(w, r);
      if (orm > best1RM) best1RM = orm;
      if (w > maxWeight || (w === maxWeight && r > bestSet.reps)) {
        maxWeight = w;
        bestSet = { weight: w, reps: r };
      }
    }

    points.push({
      sessionId: s.id,
      date: s.completedAt ?? s.startedAt,
      maxWeight,
      estimated1RM: best1RM,
      totalVolume: Math.round(totalVolume),
      bestSet,
      sets: valid,
    });
  }

  const prWeight = points.reduce((m, p) => Math.max(m, p.maxWeight), 0);
  const pr1RM = points.reduce((m, p) => Math.max(m, p.estimated1RM), 0);
  const last = points[points.length - 1];
  const prev = points.length >= 2 ? points[points.length - 2] : null;
  const deltaWeight = last && prev ? Math.round((last.maxWeight - prev.maxWeight) * 10) / 10 : null;

  let suggestedNextWeight: number | null = null;
  if (last) {
    const allHighReps = last.sets.every((s) => (s.reps ?? 0) >= 10);
    suggestedNextWeight = allHighReps ? last.maxWeight + 2.5 : last.maxWeight;
  }

  return { points, prWeight, pr1RM, deltaWeight, suggestedNextWeight };
}

export function getMuscleGroupDistribution(
  sessions: WorkoutSession[],
  program: WorkoutDay[],
): MuscleStat[] {
  const exToGroup = new Map<string, { groupId: string; groupName: string }>();
  const statsMap = new Map<string, { groupId: string; groupName: string; sets: number; volume: number }>();

  for (const day of program) {
    for (const group of day.groups) {
      statsMap.set(group.id, { groupId: group.id, groupName: group.name, sets: 0, volume: 0 });
      for (const ex of group.exercises) {
        exToGroup.set(ex.id, { groupId: group.id, groupName: group.name });
      }
    }
  }

  for (const s of sessions) {
    if (!s.completedAt) continue;
    for (const entry of s.entries) {
      const grp = exToGroup.get(entry.exerciseId);
      if (!grp) continue;
      const bucket = statsMap.get(grp.groupId);
      if (!bucket) continue;
      for (const set of entry.sets) {
        if (!isValidSet(set)) continue;
        bucket.sets += 1;
        bucket.volume += (set.weight ?? 0) * (set.reps ?? 0);
      }
    }
  }

  const list = Array.from(statsMap.values());
  const totalSets = list.reduce((sum, item) => sum + item.sets, 0) || 1;

  return list
    .map((item) => ({
      ...item,
      volume: Math.round(item.volume),
      sharePercent: Math.round((item.sets / totalSets) * 100),
    }))
    .sort((a, b) => b.volume - a.volume);
}

export function getActivityHeatmap(
  sessions: WorkoutSession[],
  weeks: number = 16,
  nowMs: number = Date.now(),
): HeatmapCell[] {
  const byDate = new Map<string, { volume: number; count: number }>();
  for (const s of sessions) {
    if (!s.completedAt) continue;
    const key = s.completedAt.slice(0, 10);
    const vol = getSessionStats(s).volume;
    const prev = byDate.get(key) ?? { volume: 0, count: 0 };
    byDate.set(key, { volume: prev.volume + vol, count: prev.count + 1 });
  }

  const maxVol = Math.max(1, ...Array.from(byDate.values()).map((v) => v.volume));
  const end = new Date(nowMs);
  end.setHours(0, 0, 0, 0);
  const totalDays = weeks * 7;
  const start = new Date(end);
  start.setDate(end.getDate() - totalDays + 1);
  // Align start to Monday
  const offset = (start.getDay() + 6) % 7;
  start.setDate(start.getDate() - offset);

  const cells: HeatmapCell[] = [];
  const cur = new Date(start);
  while (cur <= end) {
    const key = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, '0')}-${String(
      cur.getDate(),
    ).padStart(2, '0')}`;
    const info = byDate.get(key);
    const volume = info?.volume ?? 0;
    let level: 0 | 1 | 2 | 3 | 4 = 0;
    if (volume > 0) {
      const ratio = volume / maxVol;
      if (ratio >= 0.75) level = 4;
      else if (ratio >= 0.5) level = 3;
      else if (ratio >= 0.25) level = 2;
      else level = 1;
    }
    cells.push({
      dateKey: key,
      date: new Date(cur),
      volume,
      sessionsCount: info?.count ?? 0,
      level,
    });
    cur.setDate(cur.getDate() + 1);
  }

  return cells;
}

export function parseBackupJson(jsonText: string): BackupFilePayload {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('Файл не является корректным JSON.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Неверный формат файла бэкапа.');
  }

  const obj = parsed as Record<string, unknown>;
  if (obj.app !== 'workout-pwa' || obj.schemaVersion !== 1) {
    throw new Error('Ожидается файл бэкапа из приложения тренировок (workout-pwa v1).');
  }
  if (!Array.isArray(obj.program) || !Array.isArray(obj.sessions)) {
    throw new Error('В файле отсутствуют программа или история тренировок.');
  }

  return {
    app: 'workout-pwa',
    schemaVersion: 1,
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
    program: obj.program as WorkoutDay[],
    sessions: obj.sessions as WorkoutSession[],
  };
}

export function downloadBackupJson(program: WorkoutDay[], sessions: WorkoutSession[]): void {
  const payload: BackupFilePayload = {
    app: 'workout-pwa',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    program,
    sessions,
  };
  const datePart = payload.exportedAt.slice(0, 10);
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `workouts-backup-${datePart}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function formatWeight(w: number): string {
  return Number.isInteger(w) ? String(w) : String(Math.round(w * 10) / 10);
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }).replace('.', '');
}

export function formatFullDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function formatSetsInline(sets: SetLog[]): string {
  return sets
    .filter(isValidSet)
    .map((s) => `${formatWeight(s.weight ?? 0)}×${s.reps ?? 0}`)
    .join(', ');
}
