import { describe, expect, it } from 'vitest';
import { createDefaultProgram } from '../../data/defaultProgram';
import { generateDemoSessions } from '../../data/demoData';
import {
  estimate1RM,
  getActivityHeatmap,
  getDashboardKPIs,
  getExerciseAnalytics,
  getMuscleGroupDistribution,
  parseBackupJson,
} from '../analytics';

describe('dashboard analytics', () => {
  const program = createDefaultProgram();
  const anchor = new Date('2027-01-01T12:00:00.000Z');
  const demo = generateDemoSessions(program, anchor);

  it('generates realistic 3-month demo workout history', () => {
    expect(demo.length).toBeGreaterThanOrEqual(30);
    expect(demo.length).toBeLessThanOrEqual(36);
  });

  it('computes Epley 1RM accurately', () => {
    expect(estimate1RM(100, 1)).toBe(100);
    expect(estimate1RM(100, 10)).toBeCloseTo(133.3, 1);
  });

  it('computes KPIs, exercise progression, muscle balance, and heatmap', () => {
    const kpis = getDashboardKPIs(demo, '3m', anchor.getTime());
    expect(kpis.sessionsCount).toBeGreaterThan(25);
    expect(kpis.totalVolume).toBeGreaterThan(50000);
    expect(kpis.prsInPeriod).toBeGreaterThan(0);

    const bench = getExerciseAnalytics(demo, 'ex-bench-press');
    expect(bench.points.length).toBeGreaterThanOrEqual(10);
    expect(bench.prWeight).toBeGreaterThan(65);
    expect(bench.pr1RM).toBeGreaterThan(bench.prWeight);

    const muscles = getMuscleGroupDistribution(demo, program);
    expect(muscles).toHaveLength(9);
    expect(muscles.every((m) => m.sets > 0)).toBe(true);

    const heatmap = getActivityHeatmap(demo, 16, anchor.getTime());
    expect(heatmap.length).toBeGreaterThanOrEqual(112);
    expect(heatmap.some((c) => c.level > 0)).toBe(true);
  });

  it('parses backup json exported from workout-app PWA', () => {
    const json = JSON.stringify({
      app: 'workout-pwa',
      schemaVersion: 1,
      exportedAt: '2027-01-01T10:00:00.000Z',
      program,
      sessions: demo.slice(0, 2),
    });
    const parsed = parseBackupJson(json);
    expect(parsed.program).toHaveLength(3);
    expect(parsed.sessions).toHaveLength(2);
  });
});
