import { describe, expect, it } from "vitest";
import { createAppTheme } from "@themes/theme";

describe("DualConnect themes", () => {
  it("builds light and dark Material UI themes from centralized tokens", () => {
    const light = createAppTheme("light");
    const dark = createAppTheme("dark");

    expect(light.palette.mode).toBe("light");
    expect(dark.palette.mode).toBe("dark");
    expect(light.palette.background.default).not.toBe(dark.palette.background.default);
  });
});
