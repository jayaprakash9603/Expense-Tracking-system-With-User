import { describe, expect, it } from "vitest";
import { PROFILE_VISIBILITY_OPTIONS } from "./settingsConfig";

describe("PROFILE_VISIBILITY_OPTIONS", () => {
  it("uses the uppercase values the settings API validates against", () => {
    expect(PROFILE_VISIBILITY_OPTIONS.map((option) => option.value)).toEqual(["PUBLIC", "FRIENDS", "PRIVATE"]);
  });
});
