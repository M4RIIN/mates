import { describe, expect, it } from "vitest";
import { clampMinute, defaultMinute, earliestMinute, formatMinute, isDayOver, presetMinute, shiftMinute, timePresets } from "../../mobile/src/domain/invitation/clock-steps.js";

const at = (hour: number, minute: number) => new Date(2026, 11, 18, hour, minute, 0, 0);

describe("clock steps of the composer", () => {
  it("offers the next strictly future five-minute step", () => {
    expect(formatMinute(earliestMinute(at(18, 42)))).toBe("18:45");
    expect(formatMinute(earliestMinute(at(18, 45)))).toBe("18:50");
  });

  it("defaults to about thirty minutes from now", () => {
    expect(formatMinute(defaultMinute(at(18, 42)))).toBe("19:15");
  });

  it("never goes before the earliest step or past the end of the day", () => {
    const now = at(18, 42);
    expect(formatMinute(shiftMinute(19 * 60, -120, now))).toBe("18:45");
    expect(formatMinute(shiftMinute(23 * 60 + 50, 60, now))).toBe("23:59");
    expect(clampMinute(0, now)).toBe(earliestMinute(now));
  });

  it("drops presets that would cross midnight", () => {
    const late = at(22, 30);
    expect(presetMinute(timePresets[0]!, late)).not.toBeNull();
    expect(presetMinute(timePresets[2]!, late)).toBeNull();
  });

  it("detects that no slot remains today", () => {
    expect(isDayOver(at(23, 59))).toBe(true);
    expect(isDayOver(at(23, 58))).toBe(false);
  });
});
