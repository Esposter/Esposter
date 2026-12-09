import type { SrgbColor } from "#shared/models/shared/SrgbColor";

import { STANDARD_TONAL_MIX_PERCENTAGE } from "#configuration/constants";
import { UiPaletteMap } from "#configuration/UiPaletteMap";
import { MIN_TEXT_CONTRAST_RATIO } from "#shared/services/pageBuilder/critique/constants";
import { getContrastRatio } from "#shared/services/pageBuilder/critique/getContrastRatio";
import { UiStyle, UiStyles } from "#src/models/ui/UiStyle";
import { UiToken } from "#src/models/ui/UiToken";
import { ResolvedThemeModes } from "#src/services/ui/ResolvedThemeMode";
import { describe, expect, test } from "vitest";

// A six-digit hex colour as its sRGB channels, each from 0 to 1
const parseHexColor = (hexColor: string): SrgbColor => [
  Number.parseInt(hexColor.slice(1, 3), 16) / 255,
  Number.parseInt(hexColor.slice(3, 5), 16) / 255,
  Number.parseInt(hexColor.slice(5, 7), 16) / 255,
];
// `color-mix(in srgb, <hexColor> <percentage>%, <otherHexColor>)` as a six-digit hex colour, channel by channel
const getMixedHexColor = (hexColor: string, percentage: number, otherHexColor: string) =>
  `#${[1, 3, 5]
    .map((index) =>
      Math.round(
        (Number.parseInt(hexColor.slice(index, index + 2), 16) * percentage +
          Number.parseInt(otherHexColor.slice(index, index + 2), 16) * (100 - percentage)) /
          100,
      )
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
// WCAG's contrast ratio between two six-digit hex colours, from the shared ratio of their channels
const getHexContrastRatio = (hexColor: string, otherHexColor: string) =>
  getContrastRatio(parseHexColor(hexColor), parseHexColor(otherHexColor));

describe("uiPaletteMap", () => {
  const foregroundTokens = [
    UiToken.Accent,
    UiToken.Error,
    UiToken.Info,
    UiToken.Muted,
    UiToken.Success,
    UiToken.Text,
    UiToken.Warning,
  ] as const;
  const surfaceTokens = [UiToken.Background, UiToken.Lifted, UiToken.Panel] as const;

  test.each(
    UiStyles.flatMap((uiStyle) =>
      ResolvedThemeModes.flatMap((themeMode) =>
        foregroundTokens.flatMap((foregroundToken) =>
          surfaceTokens.map((surfaceToken) => [uiStyle, themeMode, foregroundToken, surfaceToken] as const),
        ),
      ),
    ),
  )("%s %s: %s on %s meets the WCAG AA contrast ratio", (uiStyle, themeMode, foregroundToken, surfaceToken) => {
    expect.hasAssertions();

    const palette = UiPaletteMap[uiStyle][themeMode];

    expect(getHexContrastRatio(palette[foregroundToken], palette[surfaceToken])).toBeGreaterThanOrEqual(
      MIN_TEXT_CONTRAST_RATIO,
    );
  });

  // The accent and danger buttons draw their label in the background colour on a fill of their own
  test.each(
    UiStyles.flatMap((uiStyle) =>
      ResolvedThemeModes.flatMap((themeMode) =>
        [UiToken.Accent, UiToken.Error].map((fillToken) => [uiStyle, themeMode, fillToken] as const),
      ),
    ),
  )("%s %s: the background on %s meets the WCAG AA contrast ratio", (uiStyle, themeMode, fillToken) => {
    expect.hasAssertions();

    const palette = UiPaletteMap[uiStyle][themeMode];

    expect(getHexContrastRatio(palette[UiToken.Background], palette[fillToken])).toBeGreaterThanOrEqual(
      MIN_TEXT_CONTRAST_RATIO,
    );
  });

  // Standard's tonal button is a translucent tone of the accent over whatever it sits on, its label the accent
  test.each(
    [UiStyle.Standard].flatMap((uiStyle) =>
      ResolvedThemeModes.flatMap((themeMode) =>
        surfaceTokens.map((surfaceToken) => [uiStyle, themeMode, surfaceToken] as const),
      ),
    ),
  )(
    "%s %s: the accent on its tonal fill over %s meets the WCAG AA contrast ratio",
    (uiStyle, themeMode, surfaceToken) => {
      expect.hasAssertions();

      const palette = UiPaletteMap[uiStyle][themeMode];

      expect(
        getHexContrastRatio(
          palette[UiToken.Accent],
          getMixedHexColor(palette[UiToken.Accent], STANDARD_TONAL_MIX_PERCENTAGE, palette[surfaceToken]),
        ),
      ).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST_RATIO);
    },
  );
});
