// @vitest-environment nuxt
import type { UserSettingsInMessage } from "@esposter/db-schema";

import { useSession } from "#src/services/auth/authClient.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useUserSettingsStore } from "#src/store/message/user/settings/index";
import {
  DEFAULT_AUTO_IDLE_THRESHOLD_MS,
  DEFAULT_INPUT_SENSITIVITY_DECIBELS,
  DEFAULT_MICROPHONE_VOLUME_PERCENTAGE,
  DEFAULT_PUSH_TO_TALK_RELEASE_DELAY_MS,
  DEFAULT_SPEAKER_VOLUME_PERCENTAGE,
  NoiseSuppressionMode,
  VoiceInputMode,
} from "@esposter/db-schema";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { beforeEach, describe, expect, test, vi } from "vitest";

interface MockSessionValue {
  data?: { user: { id: string } } | undefined;
}

describe(useUserSettingsStore, () => {
  const { trpcMsw } = setupMswTrpc();
  const userSettings: UserSettingsInMessage = {
    autoIdleThresholdMs: DEFAULT_AUTO_IDLE_THRESHOLD_MS,
    createdAt: new Date(0),
    deletedAt: null,
    inputSensitivityDecibels: DEFAULT_INPUT_SENSITIVITY_DECIBELS,
    isDeafenOnJoin: false,
    isMuteOnJoin: false,
    microphoneVolumePercentage: DEFAULT_MICROPHONE_VOLUME_PERCENTAGE,
    noiseSuppressionMode: NoiseSuppressionMode.Custom,
    pushToTalkKeybind: "",
    pushToTalkReleaseDelayMs: DEFAULT_PUSH_TO_TALK_RELEASE_DELAY_MS,
    speakerVolumePercentage: DEFAULT_SPEAKER_VOLUME_PERCENTAGE,
    updatedAt: new Date(0),
    userId: v7(),
    version: 0,
    virtualBackground: "",
    voiceInputMode: VoiceInputMode.VoiceActivity,
  };

  beforeEach(() => {
    useSession.mockReturnValue(ref<MockSessionValue>({ data: { user: { id: userSettings.userId } } }));
  });

  // Two controls write different fields of the same record, so both changes must survive — the second write
  // Reads the settings the first stored rather than the object it was holding when the user clicked. The server
  // Raises the version of the record on each write, so each answer arrives newer than the one before it
  test("keeps both queued field changes", async () => {
    expect.hasAssertions();

    const storedUserSettings = { ...userSettings };
    trpcMsw.user.readUserSettings.query(() => userSettings);
    trpcMsw.user.upsertUserSettings.mutation(({ input }) =>
      Object.assign(storedUserSettings, input, { version: storedUserSettings.version + 1 }),
    );
    const userSettingsStore = useUserSettingsStore();
    const { userSettings: heldUserSettings } = storeToRefs(userSettingsStore);
    const { readUserSettings, updateUserSettings } = userSettingsStore;
    await readUserSettings();
    updateUserSettings({ isMuteOnJoin: true });
    updateUserSettings({ isDeafenOnJoin: true });
    await flushPromises();

    expect(heldUserSettings.value).toStrictEqual(storedUserSettings);
  });

  // One record for the whole session, so every surface that raises the dialog asks for it and only the first
  // Ask reaches the server — the concurrent ones join that request rather than issuing duplicates of it
  test("reads the user settings once for repeat and concurrent opens", async () => {
    expect.hasAssertions();

    const handler = vi.fn<() => UserSettingsInMessage>(() => userSettings);
    trpcMsw.user.readUserSettings.query(handler);
    const userSettingsStore = useUserSettingsStore();
    const { userSettings: storedUserSettings } = storeToRefs(userSettingsStore);
    const { readUserSettings } = userSettingsStore;
    await Promise.all([readUserSettings(), readUserSettings()]);
    await readUserSettings();

    expect(handler).toHaveBeenCalledTimes(1);
    expect(storedUserSettings.value).toStrictEqual(userSettings);
  });
});
