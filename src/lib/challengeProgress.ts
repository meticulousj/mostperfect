export const CHALLENGE_STORAGE_KEY = "mostperfect-challenge";

export interface ChallengeProgress {
  completedDays: number[];
  reflections: Record<string, string>;
  startedAt: string | null;
  completedAt: string | null;
}

export const emptyChallengeProgress = (): ChallengeProgress => ({
  completedDays: [],
  reflections: {},
  startedAt: null,
  completedAt: null,
});

export const isChallengeDay = (day: number) =>
  Number.isInteger(day) && day >= 1 && day <= 30;

export const normalizeChallengeProgress = (value: unknown): ChallengeProgress => {
  const raw = value && typeof value === "object" ? (value as Partial<ChallengeProgress>) : {};
  const completedDays = Array.isArray(raw.completedDays)
    ? Array.from(
        new Set(
          raw.completedDays.filter(
            (day): day is number => typeof day === "number" && isChallengeDay(day)
          )
        )
      ).sort((a, b) => a - b)
    : [];

  const reflections: Record<string, string> = {};
  if (raw.reflections && typeof raw.reflections === "object") {
    for (const [key, entry] of Object.entries(raw.reflections)) {
      if (isChallengeDay(Number(key)) && typeof entry === "string" && entry.trim()) {
        reflections[key] = entry;
      }
    }
  }

  return {
    completedDays,
    reflections,
    startedAt: typeof raw.startedAt === "string" ? raw.startedAt : null,
    completedAt:
      completedDays.length === 30 && typeof raw.completedAt === "string"
        ? raw.completedAt
        : null,
  };
};

export const toggleChallengeDay = (
  progress: ChallengeProgress,
  day: number,
  now = new Date().toISOString()
): ChallengeProgress => {
  if (!isChallengeDay(day)) return progress;

  const wasCompleted = progress.completedDays.includes(day);
  const completedDays = wasCompleted
    ? progress.completedDays.filter((item) => item !== day)
    : [...progress.completedDays, day].sort((a, b) => a - b);

  return {
    ...progress,
    completedDays,
    startedAt: wasCompleted ? progress.startedAt : progress.startedAt ?? now,
    completedAt: completedDays.length === 30 ? now : null,
  };
};

export const updateChallengeReflection = (
  progress: ChallengeProgress,
  day: number,
  reflection: string
): ChallengeProgress => {
  if (!isChallengeDay(day)) return progress;

  const reflections = { ...progress.reflections };
  if (reflection.trim()) reflections[String(day)] = reflection;
  else delete reflections[String(day)];

  return { ...progress, reflections };
};

export const getNextChallengeDay = (completedDays: number[]): number | null => {
  for (let day = 1; day <= 30; day += 1) {
    if (!completedDays.includes(day)) return day;
  }
  return null;
};
