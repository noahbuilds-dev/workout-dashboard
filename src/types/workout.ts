export interface Exercise {
  id: string;
  name: string;
  targetSets: number;
  targetReps: string;
  notes?: string;
}

export interface MuscleGroup {
  id: string;
  name: string;
  exercises: Exercise[];
}

export interface WorkoutDay {
  id: string;
  title: string;
  groups: MuscleGroup[];
}

export interface SetLog {
  id: string;
  weight: number | null;
  reps: number | null;
  completed: boolean;
}

export interface ExerciseLog {
  exerciseId: string;
  exerciseName: string;
  sets: SetLog[];
}

export interface WorkoutSession {
  id: string;
  dayId: string;
  dayTitle: string;
  startedAt: string;
  completedAt?: string;
  entries: ExerciseLog[];
}

export interface BackupFilePayload {
  app: 'workout-pwa';
  schemaVersion: 1;
  exportedAt: string;
  program: WorkoutDay[];
  sessions: WorkoutSession[];
}

export type DateRangeKey = '1m' | '3m' | '6m' | '1y' | 'all';

export interface ExercisePoint {
  sessionId: string;
  date: string;
  maxWeight: number;
  estimated1RM: number;
  totalVolume: number;
  bestSet: { weight: number; reps: number };
  sets: SetLog[];
}

export interface MuscleStat {
  groupId: string;
  groupName: string;
  sets: number;
  volume: number;
  sharePercent: number;
}

export interface HeatmapCell {
  dateKey: string;
  date: Date;
  volume: number;
  sessionsCount: number;
  level: 0 | 1 | 2 | 3 | 4;
}
