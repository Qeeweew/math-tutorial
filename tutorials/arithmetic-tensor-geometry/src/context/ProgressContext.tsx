import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { ChapterId } from '../types/course';

const STORAGE_KEY = 'atg-textbook-v2';

const VALID_CHAPTER_IDS = new Set<ChapterId>([
  'home',
  'ch0',
  'ch1',
  'ch2',
  'ch3',
  'ch4',
  'ch5',
  'ch6',
  'ch7',
  'ch8',
  'ch9',
  'ch10',
  'glossary',
]);

interface PersistedProgress {
  completedExercises: Record<string, boolean>;
  exploredLabs: Record<string, boolean>;
  completedChapters: Record<string, boolean>;
}

const EMPTY_PROGRESS: PersistedProgress = {
  completedExercises: {},
  exploredLabs: {},
  completedChapters: {},
};

function parseHashChapter(): ChapterId {
  if (typeof window === 'undefined') return 'home';
  const raw = window.location.hash.replace(/^#\/?/, '').trim() as ChapterId;
  return VALID_CHAPTER_IDS.has(raw) ? raw : 'home';
}

function loadStoredProgress(): PersistedProgress {
  if (typeof window === 'undefined') return EMPTY_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PersistedProgress>;
    return {
      completedExercises:
        parsed.completedExercises && typeof parsed.completedExercises === 'object'
          ? parsed.completedExercises
          : {},
      exploredLabs:
        parsed.exploredLabs && typeof parsed.exploredLabs === 'object'
          ? parsed.exploredLabs
          : {},
      completedChapters:
        parsed.completedChapters && typeof parsed.completedChapters === 'object'
          ? parsed.completedChapters
          : {},
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

export interface ProgressContextValue {
  currentChapter: ChapterId;
  navigate: (id: ChapterId) => void;
  completedExercises: Record<string, boolean>;
  toggleExercise: (id: string) => void;
  exploredLabs: Record<string, boolean>;
  markLabExplored: (id: string) => void;
  completedChapters: Record<string, boolean>;
  toggleChapterComplete: (id: string) => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [currentChapter, setCurrentChapter] = useState<ChapterId>(() => parseHashChapter());
  const [progress, setProgress] = useState<PersistedProgress>(() => loadStoredProgress());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota or private mode restrictions
    }
  }, [progress]);

  useEffect(() => {
    const handleHashChange = () => {
      const next = parseHashChapter();
      setCurrentChapter(next);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = useCallback((id: ChapterId) => {
    setCurrentChapter(id);
    if (typeof window !== 'undefined') {
      const targetHash = `#${id}`;
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const toggleExercise = useCallback((id: string) => {
    setProgress((prev) => ({
      ...prev,
      completedExercises: {
        ...prev.completedExercises,
        [id]: !prev.completedExercises[id],
      },
    }));
  }, []);

  const markLabExplored = useCallback((id: string) => {
    setProgress((prev) => {
      if (prev.exploredLabs[id]) return prev;
      return {
        ...prev,
        exploredLabs: {
          ...prev.exploredLabs,
          [id]: true,
        },
      };
    });
  }, []);

  const toggleChapterComplete = useCallback((id: string) => {
    setProgress((prev) => ({
      ...prev,
      completedChapters: {
        ...prev.completedChapters,
        [id]: !prev.completedChapters[id],
      },
    }));
  }, []);

  const value = useMemo<ProgressContextValue>(
    () => ({
      currentChapter,
      navigate,
      completedExercises: progress.completedExercises,
      toggleExercise,
      exploredLabs: progress.exploredLabs,
      markLabExplored,
      completedChapters: progress.completedChapters,
      toggleChapterComplete,
    }),
    [
      currentChapter,
      navigate,
      progress.completedExercises,
      progress.exploredLabs,
      progress.completedChapters,
      toggleExercise,
      markLabExplored,
      toggleChapterComplete,
    ],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return ctx;
}
