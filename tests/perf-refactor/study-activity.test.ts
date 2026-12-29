import { describe, expect, it } from "vitest";
import {
  clampStudyDeltaSeconds,
  formatLocalDateKey,
  formatStudyDuration,
  formatWatchHoursFromSeconds,
  getActivityIntensityLevel,
  MAX_STUDY_DELTA_SECONDS,
  normalizeActivityDateKey,
  resolveActivityDateKey,
} from "@/lib/study-activity";

describe("study activity helpers", () => {
  it("clamps study delta seconds safely", () => {
    expect(clampStudyDeltaSeconds(undefined)).toBe(0);
    expect(clampStudyDeltaSeconds(-10)).toBe(0);
    expect(clampStudyDeltaSeconds(Number.NaN)).toBe(0);
    expect(clampStudyDeltaSeconds(42.9)).toBe(42);
    expect(clampStudyDeltaSeconds(MAX_STUDY_DELTA_SECONDS + 999)).toBe(
      MAX_STUDY_DELTA_SECONDS
    );
  });

  it("normalizes date keys without shifting yyyy-MM-dd strings", () => {
    expect(normalizeActivityDateKey("2026-12-27")).toBe("2026-12-27");
    expect(normalizeActivityDateKey("not-a-date")).toBeNull();
    expect(normalizeActivityDateKey("2026-06-04T12:00:00.000Z")).toMatch(
      /^\d{4}-\d{2}-\d{2}$/
    );
  });

  it("accepts client activity dates within one day of now and rejects far dates", () => {
    const now = new Date(2026, 11, 27, 12, 0, 0); // Dec 27, 2026 local noon
    expect(resolveActivityDateKey("2026-12-27", now)).toBe("2026-12-27");
    expect(resolveActivityDateKey("2026-12-28", now)).toBe("2026-12-28");
    expect(resolveActivityDateKey("2026-12-26", now)).toBe("2026-12-26");
    expect(resolveActivityDateKey("2020-01-01", now)).toBe(
      formatLocalDateKey(now)
    );
    expect(resolveActivityDateKey("invalid", now)).toBe(
      formatLocalDateKey(now)
    );
  });

  it("maps daily study duration into the 4-tier heatmap intensity levels", () => {
    expect(
      getActivityIntensityLevel({ completed: false, studiedSeconds: 0 })
    ).toBe(0);
    expect(
      getActivityIntensityLevel({ completed: true, studiedSeconds: 0 })
    ).toBe(1);
    expect(
      getActivityIntensityLevel({ completed: true, studiedSeconds: 600 })
    ).toBe(1);
    expect(
      getActivityIntensityLevel({ completed: true, studiedSeconds: 1800 })
    ).toBe(2);
    expect(
      getActivityIntensityLevel({ completed: true, studiedSeconds: 3600 })
    ).toBe(3);
    expect(
      getActivityIntensityLevel({ completed: true, studiedSeconds: 7200 })
    ).toBe(4);
  });

  it("formats study durations for heatmap tooltips", () => {
    expect(formatStudyDuration(0)).toBe("");
    expect(formatStudyDuration(45)).toBe("< 1 min studied");
    expect(formatStudyDuration(1500)).toBe("25 min studied");
    expect(formatStudyDuration(3600)).toBe("1 hr studied");
    expect(formatStudyDuration(8280)).toBe("2.3 hrs studied");
  });

  it("formats tracked watch hours for the metrics card", () => {
    expect(formatWatchHoursFromSeconds(0)).toEqual({ value: "0", unit: "hrs" });
    expect(formatWatchHoursFromSeconds(60)).toEqual({
      value: "< 0.1",
      unit: "hrs",
    });
    expect(formatWatchHoursFromSeconds(1800)).toEqual({
      value: "0.5",
      unit: "hrs",
    });
    expect(formatWatchHoursFromSeconds(3600)).toEqual({
      value: "1",
      unit: "hr",
    });
    expect(formatWatchHoursFromSeconds(8280)).toEqual({
      value: "2.3",
      unit: "hrs",
    });
  });
});
