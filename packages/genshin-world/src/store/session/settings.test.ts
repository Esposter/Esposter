// @vitest-environment happy-dom
import { GENSHIN_SETTINGS_STORAGE_KEY } from "#src/services/menu/constants";
import { useWorldSessionStore } from "#src/store/session/session";
import { restartTestWorldSession, startTestWorldSession } from "#src/store/session/session.fixture";
import { useWorldSettingsStore } from "#src/store/session/settings";
import { QualityTier } from "genshin-engine";
import { GameLanguage } from "genshin-text";
import { storeToRefs } from "pinia";
import { afterEach, describe, expect, test } from "vitest";

describe(useWorldSettingsStore, () => {
  afterEach(() => {
    localStorage.clear();
  });

  test("takes the host's language and tier as the defaults of each session, with nothing saved", () => {
    expect.hasAssertions();

    startTestWorldSession({ language: GameLanguage.English, qualityTier: QualityTier.High });
    const worldSettingsStore = useWorldSettingsStore();
    const { settings } = storeToRefs(worldSettingsStore);
    const { start } = worldSettingsStore;

    start();

    expect(settings.value.qualityTier).toBe(QualityTier.High);
    expect(settings.value.language).toBe(GameLanguage.English);

    const worldSessionStore = useWorldSessionStore();
    worldSessionStore.stop();
    restartTestWorldSession({ language: GameLanguage.Japanese, qualityTier: QualityTier.Low });

    start();

    expect(settings.value.qualityTier).toBe(QualityTier.Low);
    expect(settings.value.language).toBe(GameLanguage.Japanese);
  });

  test("keeps a saved choice over the host's tier and language, and takes the host's for what is not saved", () => {
    expect.hasAssertions();

    localStorage.setItem(GENSHIN_SETTINGS_STORAGE_KEY, JSON.stringify({ qualityTier: QualityTier.Medium }));
    startTestWorldSession({ language: GameLanguage.Japanese, qualityTier: QualityTier.Low });
    const worldSettingsStore = useWorldSettingsStore();
    const { settings } = storeToRefs(worldSettingsStore);
    const { start } = worldSettingsStore;

    start();

    expect(settings.value.qualityTier).toBe(QualityTier.Medium);
    expect(settings.value.language).toBe(GameLanguage.Japanese);
  });
});
