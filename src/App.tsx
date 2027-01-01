import { useEffect, useRef, useState } from 'react';
import type { DateRangeKey, WorkoutDay, WorkoutSession } from './types/workout';
import { createDefaultProgram } from './data/defaultProgram';
import { generateDemoSessions } from './data/demoData';
import { downloadBackupJson, parseBackupJson } from './utils/analytics';
import { OverviewPage } from './components/OverviewPage';
import { ExercisesPage } from './components/ExercisesPage';
import { MusclesPage } from './components/MusclesPage';
import { HistoryPage } from './components/HistoryPage';
import { ProgramBuilderPage } from './components/ProgramBuilderPage';
import {
  BalanceIcon,
  BuilderIcon,
  DownloadIcon,
  DumbbellIcon,
  HistoryIcon,
  OverviewIcon,
  SparkleIcon,
  SunMoonIcon,
  TrendIcon,
  UploadIcon,
} from './components/Icons';

type PageId = 'overview' | 'exercises' | 'muscles' | 'history' | 'builder';

const LS_KEY = 'workout_dashboard_data_v1';

interface StoredState {
  program: WorkoutDay[];
  sessions: WorkoutSession[];
  sourceLabel: string;
}

function loadState(): StoredState {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredState>;
      if (Array.isArray(parsed.program) && Array.isArray(parsed.sessions)) {
        return {
          program: parsed.program.length > 0 ? parsed.program : createDefaultProgram(),
          sessions: parsed.sessions,
          sourceLabel: parsed.sourceLabel ?? 'Локальные данные',
        };
      }
    }
  } catch {
    // fallback
  }
  return {
    program: createDefaultProgram(),
    sessions: [],
    sourceLabel: 'Нет загруженных тренировок',
  };
}

const RANGES: { key: DateRangeKey; label: string }[] = [
  { key: '1m', label: '1М' },
  { key: '3m', label: '3М' },
  { key: '6m', label: '6М' },
  { key: '1y', label: '1Г' },
  { key: 'all', label: 'Всё' },
];

const PAGE_TITLES: Record<PageId, string> = {
  overview: 'Обзор тренировок',
  exercises: 'Аналитика по упражнениям',
  muscles: 'Баланс мышечных групп',
  history: 'Журнал тренировок',
  builder: 'Редактор программы',
};

export function App() {
  const [state, setState] = useState<StoredState>(() => loadState());
  const [page, setPage] = useState<PageId>('overview');
  const [range, setRange] = useState<DateRangeKey>('3m');
  const [toast, setToast] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  // Sync color-scheme across browser tabs (Modern Web Guidance)
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== 'color-scheme') return;
      const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
      if (meta) {
        meta.content = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : 'light dark';
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  const toggleColorScheme = () => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    if (!meta) return;
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const systemScheme = systemDark ? 'dark' : 'light';
    const stored = localStorage.getItem('color-scheme');
    const rendered = stored === 'light' || stored === 'dark' ? stored : systemScheme;
    const target = rendered === 'dark' ? 'light' : 'dark';

    if (target === systemScheme) {
      localStorage.removeItem('color-scheme');
      meta.content = 'light dark';
    } else {
      localStorage.setItem('color-scheme', target);
      meta.content = target;
    }
  };

  const handleLoadDemo = () => {
    const prog = state.program.length > 0 ? state.program : createDefaultProgram();
    const demoSessions = generateDemoSessions(prog);
    setState({
      program: prog,
      sessions: demoSessions,
      sourceLabel: `Демо-история (${demoSessions.length} трен.)`,
    });
    showToast(`Загружены демо-данные: ${demoSessions.length} тренировок за 3 месяца`);
  };

  const handleClearData = () => {
    if (
      !window.confirm(
        'Очистить загруженную историю тренировок? Программа тренировок при этом сохранится.',
      )
    ) {
      return;
    }
    setState((prev) => ({
      ...prev,
      sessions: [],
      sourceLabel: 'Нет загруженных тренировок',
    }));
    showToast('История тренировок очищена');
  };

  const handleImportFile = async (file: File) => {
    try {
      const text = await file.text();
      const payload = parseBackupJson(text);
      setState({
        program: payload.program.length > 0 ? payload.program : createDefaultProgram(),
        sessions: payload.sessions,
        sourceLabel: file.name,
      });
      showToast(`Импортировано тренировок: ${payload.sessions.length}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Ошибка чтения файла');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) void handleImportFile(file);
  };

  const handleExport = () => {
    downloadBackupJson(state.program, state.sessions);
    showToast('Файл workouts-backup.json сохранён');
  };

  return (
    <div
      className="layout"
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) void handleImportFile(file);
      }}
    >
      <aside className="sidebar" aria-label="Навигация дашборда">
        <div className="brand">
          <div className="brand-mark">
            <DumbbellIcon size={18} />
          </div>
          <div>
            <div className="brand-name">IronLog</div>
            <div className="brand-sub">Аналитика тренировок</div>
          </div>
        </div>

        <nav className="nav-list">
          <button
            type="button"
            className={`nav-item ${page === 'overview' ? 'active' : ''}`}
            onClick={() => setPage('overview')}
          >
            <OverviewIcon /> Обзор
          </button>
          <button
            type="button"
            className={`nav-item ${page === 'exercises' ? 'active' : ''}`}
            onClick={() => setPage('exercises')}
          >
            <TrendIcon /> Упражнения
          </button>
          <button
            type="button"
            className={`nav-item ${page === 'muscles' ? 'active' : ''}`}
            onClick={() => setPage('muscles')}
          >
            <BalanceIcon /> Баланс мышц
          </button>
          <button
            type="button"
            className={`nav-item ${page === 'history' ? 'active' : ''}`}
            onClick={() => setPage('history')}
          >
            <HistoryIcon /> Журнал
          </button>
          <button
            type="button"
            className={`nav-item ${page === 'builder' ? 'active' : ''}`}
            onClick={() => setPage('builder')}
          >
            <BuilderIcon /> Программа
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="data-pill">
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {state.sourceLabel}
            </span>
            <span className="num" style={{ fontWeight: 700, color: 'var(--text)' }}>
              {state.sessions.length}
            </span>
          </div>
          <button type="button" className="btn btn-secondary" onClick={handleLoadDemo}>
            <SparkleIcon /> Демо-данные (3 мес.)
          </button>
          {state.sessions.length > 0 && (
            <button type="button" className="btn btn-danger" onClick={handleClearData}>
              Очистить данные
            </button>
          )}
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <h1 className="page-title">{PAGE_TITLES[page]}</h1>

          <div className="topbar-controls">
            {page !== 'builder' && (
              <div className="range-group" role="group" aria-label="Период анализа">
                {RANGES.map((r) => (
                  <button
                    key={r.key}
                    type="button"
                    className={`range-btn ${range === r.key ? 'active' : ''}`}
                    onClick={() => setRange(r.key)}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => fileInputRef.current?.click()}
            >
              <UploadIcon /> Импорт .json
            </button>

            <button type="button" className="btn btn-primary" onClick={handleExport}>
              <DownloadIcon /> Экспорт .json
            </button>

            <button
              type="button"
              className="icon-only-btn"
              aria-label="Переключить светлую или тёмную тему"
              title="Сменить тему"
              onClick={toggleColorScheme}
            >
              <SunMoonIcon />
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />
          </div>
        </header>

        <main className="content">
          {isDragging && (
            <div className="dropzone dragging">
              <strong>Отпустите файл workouts-backup-*.json для импорта</strong>
            </div>
          )}

          {page === 'overview' && (
            <OverviewPage
              program={state.program}
              sessions={state.sessions}
              range={range}
              onLoadDemo={handleLoadDemo}
              onTriggerImport={() => fileInputRef.current?.click()}
              onOpenMuscles={() => setPage('muscles')}
              onOpenHistory={() => setPage('history')}
            />
          )}

          {page === 'exercises' && (
            <ExercisesPage program={state.program} sessions={state.sessions} range={range} />
          )}

          {page === 'muscles' && (
            <MusclesPage program={state.program} sessions={state.sessions} range={range} />
          )}

          {page === 'history' && (
            <HistoryPage program={state.program} sessions={state.sessions} range={range} />
          )}

          {page === 'builder' && (
            <ProgramBuilderPage
              program={state.program}
              onChangeProgram={(program) =>
                setState((prev) => ({ ...prev, program }))
              }
              onExportJson={handleExport}
            />
          )}
        </main>
      </div>

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
