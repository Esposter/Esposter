import { startTestWorldSession } from "#src/store/session/session.fixture";
import { useWorldSettingsStore } from "#src/store/session/settings";
import { QualityTier } from "genshin-engine";
import { storeToRefs } from "pinia";
import { describe, expect, test } from "vitest";

describe(useWorldSettingsStore, () => {
  test("holds the tier a session started at until its next start", () => {
    expect.hasAssertions();

    startTestWorldSession({ qualityTier: QualityTier.Medium });
    const worldSettingsStore = useWorldSettingsStore();
    const { settings, worldQualityTier } = storeToRefs(worldSettingsStore);
    const { start } = worldSettingsStore;

    expect(worldQualityTier.value).toBe(QualityTier.Medium);

    settings.value = { ...settings.value, qualityTier: QualityTier.Low };

    expect(worldQualityTier.value).toBe(QualityTier.Medium);

    start();

    expect(worldQualityTier.value).toBe(QualityTier.Low);
  });
});
