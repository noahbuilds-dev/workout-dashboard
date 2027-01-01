import type { WorkoutDay } from '../types/workout';

const DEFAULT_SETS = 3;
const DEFAULT_REPS = '10–12';

const DEFAULT_PROGRAM: WorkoutDay[] = [
  {
    id: 'day-1',
    title: 'День 1',
    groups: [
      {
        id: 'grp-chest',
        name: 'Грудь',
        exercises: [
          { id: 'ex-bench-press', name: 'Жим штанги лежа', targetSets: DEFAULT_SETS, targetReps: DEFAULT_REPS },
          { id: 'ex-incline-db-press', name: 'Жим гантелей лежа под углом 30', targetSets: DEFAULT_SETS, targetReps: DEFAULT_REPS },
          { id: 'ex-pec-deck', name: 'Бабочка', targetSets: DEFAULT_SETS, targetReps: DEFAULT_REPS },
        ],
      },
      {
        id: 'grp-biceps',
        name: 'Бицепс',
        exercises: [
          { id: 'ex-scott-curl', name: 'Подъем штанги на скамье Скотта', targetSets: DEFAULT_SETS, targetReps: DEFAULT_REPS },
          { id: 'ex-incline-db-curl', name: 'Подъем гантелей на скамье под углом 30', targetSets: DEFAULT_SETS, targetReps: DEFAULT_REPS },
        ],
      },
      {
        id: 'grp-shoulders',
        name: 'Плечи',
        exercises: [
          { id: 'ex-seated-db-press', name: 'Жим гантелей сидя', targetSets: DEFAULT_SETS, targetReps: DEFAULT_REPS },
          { id: 'ex-lateral-raise', name: 'Разведение гантелей в стороны стоя', targetSets: DEFAULT_SETS, targetReps: DEFAULT_REPS },
          { id: 'ex-behind-back-row', name: 'Тяга штанги за спиной', targetSets: DEFAULT_SETS, targetReps: DEFAULT_REPS },
          { id: 'ex-reverse-pec-deck', name: 'Обратный пек-дек', targetSets: DEFAULT_SETS, targetReps: DEFAULT_REPS },
        ],
      },
    ],
  },
  {
    id: 'day-2',
    title: 'День 2',
    groups: [
      {
        id: 'grp-hamstrings',
        name: 'Бицепс бедра',
        exercises: [
          { id: 'ex-deadlift', name: 'Становая тяга', targetSets: DEFAULT_SETS, targetReps: DEFAULT_REPS },
          { id: 'ex-lying-leg-curl', name: 'Сгибание ног в тренажере лежа', targetSets: DEFAULT_SETS, targetReps: DEFAULT_REPS },
          { id: 'ex-hip-thrust', name: 'Ягодичный мост', targetSets: DEFAULT_SETS, targetReps: DEFAULT_REPS },
        ],
      },
      {
        id: 'grp-back',
        name: 'Спина',
        exercises: [
          { id: 'ex-weighted-pullups', name: 'Подтягивания с отягощением', targetSets: DEFAULT_SETS, targetReps: DEFAULT_REPS },
          { id: 'ex-lever-row', name: 'Рычажная тяга', targetSets: DEFAULT_SETS, targetReps: DEFAULT_REPS },
          { id: 'ex-seated-cable-row-waist', name: 'Тяга горизонтального блока к поясу в наклоне', targetSets: DEFAULT_SETS, targetReps: DEFAULT_REPS },
        ],
      },
      {
        id: 'grp-traps',
        name: 'Трапеция',
        exercises: [
          { id: 'ex-db-shrugs', name: 'Шраги с гантелями стоя', targetSets: DEFAULT_SETS, targetReps: DEFAULT_REPS },
          { id: 'ex-incline-trap-row', name: 'Тяга гантелей на трапеция с упором в скамью 45 градусов', targetSets: DEFAULT_SETS, targetReps: DEFAULT_REPS },
          { id: 'ex-seated-cable-row-chest', name: 'Тяга горизонтального блока к груди', targetSets: DEFAULT_SETS, targetReps: DEFAULT_REPS },
        ],
      },
    ],
  },
  {
    id: 'day-3',
    title: 'День 3',
    groups: [
      {
        id: 'grp-quads',
        name: 'Квадрицепс',
        exercises: [
          { id: 'ex-barbell-squat', name: 'Приседания со штангой на плечах', targetSets: DEFAULT_SETS, targetReps: DEFAULT_REPS },
          { id: 'ex-leg-press', name: 'Жим платформы ногами', targetSets: DEFAULT_SETS, targetReps: DEFAULT_REPS },
          { id: 'ex-leg-extension', name: 'Разгибание ног сидя', targetSets: DEFAULT_SETS, targetReps: DEFAULT_REPS },
        ],
      },
      {
        id: 'grp-triceps',
        name: 'Трицепс',
        exercises: [
          { id: 'ex-weighted-dips', name: 'Брусья с отягощением', targetSets: DEFAULT_SETS, targetReps: DEFAULT_REPS },
          { id: 'ex-french-press', name: 'Французский жим', targetSets: DEFAULT_SETS, targetReps: DEFAULT_REPS },
          { id: 'ex-cable-pushdown', name: 'Разгибания в блоке', targetSets: DEFAULT_SETS, targetReps: DEFAULT_REPS },
        ],
      },
      {
        id: 'grp-forearms',
        name: 'Предплечья',
        exercises: [
          { id: 'ex-wrist-curls', name: 'Подъём штанги на предплечья сидя прямой и обратный хват', targetSets: DEFAULT_SETS, targetReps: DEFAULT_REPS },
          { id: 'ex-barbell-rollout', name: 'Выкат веса со штангой', targetSets: DEFAULT_SETS, targetReps: DEFAULT_REPS },
        ],
      },
    ],
  },
];

export function createDefaultProgram(): WorkoutDay[] {
  return structuredClone(DEFAULT_PROGRAM);
}
