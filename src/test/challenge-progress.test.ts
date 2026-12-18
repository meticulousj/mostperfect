import { describe, expect, it } from "vitest";
import { challengeDays } from "@/data/challengeContent";
import {
  emptyChallengeProgress,
  getNextChallengeDay,
  normalizeChallengeProgress,
  toggleChallengeDay,
  updateChallengeReflection,
} from "@/lib/challengeProgress";

describe("30-day challenge", () => {
  it("contains every day from 1 through 30 in order", () => {
    expect(challengeDays.map((day) => day.day)).toEqual(
      Array.from({ length: 30 }, (_, index) => index + 1)
    );
    expect(challengeDays.map((day) => day.phase)).toEqual([
      ...Array(7).fill(1),
      ...Array(7).fill(2),
      ...Array(7).fill(3),
      ...Array(9).fill(4),
    ]);
  });

  it("moves to the first incomplete day and allows a completion to be undone", () => {
    const started = toggleChallengeDay(emptyChallengeProgress(), 1, "2026-12-18T00:00:00.000Z");
    expect(started.completedDays).toEqual([1]);
    expect(started.startedAt).toBe("2026-12-18T00:00:00.000Z");
    expect(getNextChallengeDay(started.completedDays)).toBe(2);

    const undone = toggleChallengeDay(started, 1, "2026-12-18T01:00:00.000Z");
    expect(undone.completedDays).toEqual([]);
    expect(getNextChallengeDay(undone.completedDays)).toBe(1);
  });

  it("records completion only when all 30 days are complete", () => {
    let progress = emptyChallengeProgress();
    for (let day = 1; day <= 29; day += 1) {
      progress = toggleChallengeDay(progress, day, "2026-12-18T00:00:00.000Z");
    }
    expect(progress.completedAt).toBeNull();

    progress = toggleChallengeDay(progress, 30, "2026-12-30T00:00:00.000Z");
    expect(progress.completedAt).toBe("2026-12-30T00:00:00.000Z");
    expect(getNextChallengeDay(progress.completedDays)).toBeNull();
  });

  it("keeps valid saved progress and discards invalid or duplicate days", () => {
    const progress = normalizeChallengeProgress({
      completedDays: [2, 1, 2, 0, 31, 1.5],
      reflections: { "1": "A useful note", "2": "   ", "31": "Invalid" },
      startedAt: "2026-12-18T00:00:00.000Z",
      completedAt: "2026-12-30T00:00:00.000Z",
    });

    expect(progress.completedDays).toEqual([1, 2]);
    expect(progress.reflections).toEqual({ "1": "A useful note" });
    expect(progress.completedAt).toBeNull();
  });

  it("saves a reflection and removes it when cleared", () => {
    const started = emptyChallengeProgress();
    const reflected = updateChallengeReflection(started, 4, "I tested the belief.");
    expect(reflected.reflections["4"]).toBe("I tested the belief.");

    const cleared = updateChallengeReflection(reflected, 4, "   ");
    expect(cleared.reflections["4"]).toBeUndefined();
  });
});
