import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CHALLENGE_STORAGE_KEY,
  emptyChallengeProgress,
  getNextChallengeDay,
  normalizeChallengeProgress,
  toggleChallengeDay,
  updateChallengeReflection,
  type ChallengeProgress,
} from "@/lib/challengeProgress";

const readChallenge = (): ChallengeProgress => {
  try {
    const stored = localStorage.getItem(CHALLENGE_STORAGE_KEY);
    return stored ? normalizeChallengeProgress(JSON.parse(stored)) : emptyChallengeProgress();
  } catch {
    return emptyChallengeProgress();
  }
};

export const useChallenge = () => {
  const [progress, setProgress] = useState<ChallengeProgress>(readChallenge);

  useEffect(() => {
    try {
      localStorage.setItem(CHALLENGE_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // The challenge remains usable when device storage is unavailable.
    }
  }, [progress]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === CHALLENGE_STORAGE_KEY) setProgress(readChallenge());
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const toggleDay = useCallback((day: number) => {
    setProgress((current) => toggleChallengeDay(current, day));
  }, []);

  const setReflection = useCallback((day: number, reflection: string) => {
    setProgress((current) => updateChallengeReflection(current, day, reflection));
  }, []);

  const resetChallenge = useCallback(() => {
    setProgress(emptyChallengeProgress());
  }, []);

  const completedCount = progress.completedDays.length;
  const percentage = Math.round((completedCount / 30) * 100);
  const nextDay = useMemo(() => getNextChallengeDay(progress.completedDays), [progress.completedDays]);

  return {
    progress,
    completedCount,
    percentage,
    nextDay,
    isCompleted: (day: number) => progress.completedDays.includes(day),
    toggleDay,
    setReflection,
    resetChallenge,
  };
};
