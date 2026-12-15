import type { WorldDevHandleOptions } from "#src/models/world/WorldDevHandleOptions";
import type { Except } from "type-fest";

import { useDevRegistration } from "#src/composables/useDevRegistration";
import { WorldFrameSlot } from "#src/models/world/WorldFrameSlot";
import { createBagCommand } from "#src/services/dev/commands/createBagCommand";
import { createHealCommand } from "#src/services/dev/commands/createHealCommand";
import { createHoldCommand } from "#src/services/dev/commands/createHoldCommand";
import { createKillsCommand } from "#src/services/dev/commands/createKillsCommand";
import { createQuestCommand } from "#src/services/dev/commands/createQuestCommand";
import { createScreenCommand } from "#src/services/dev/commands/createScreenCommand";
import { createStateCommand } from "#src/services/dev/commands/createStateCommand";
import { createTeleportCommand } from "#src/services/dev/commands/createTeleportCommand";
import { createTimeCommand } from "#src/services/dev/commands/createTimeCommand";
import { createTimescaleCommand } from "#src/services/dev/commands/createTimescaleCommand";
import { DEV_SCENARIOS } from "#src/services/dev/scenarios/constants";
import { useWorldArchiveStore } from "#src/store/progression/archive";
import { useWorldPartyStore } from "#src/store/progression/party";
import { useWorldQuestsStore } from "#src/store/progression/quests";
import { useWorldFrameStore } from "#src/store/session/frame";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { useWorldMapStore } from "#src/store/world/map";
import { storeToRefs } from "pinia";

// The world's developer commands, joined to the registry by the session that holds the state they read and change: they
// Register once it mounts and leave when it goes, so each command exists exactly while the state it changes does. The
// Session steps the holds once a frame, after the frame has read the input, and returns that step. The state the
// Commands read and change is the stores' own, so the caller gives only what the scene and the host hold
export const useWorldDevHandles = ({
  body,
  devRegistry,
  getCharacterName,
  getGameClock,
  getWeather,
  inputTarget,
}: Pick<
  WorldDevHandleOptions,
  "body" | "devRegistry" | "getCharacterName" | "getGameClock" | "getWeather" | "inputTarget"
>) => {
  const frameListeners = new Set<(deltaSeconds: number) => void>();
  const worldFrameStore = useWorldFrameStore();
  const { register } = worldFrameStore;
  const worldArchiveStore = useWorldArchiveStore();
  const { archiveKillsMap } = storeToRefs(worldArchiveStore);
  const worldMapStore = useWorldMapStore();
  const { jumpLandmarks } = storeToRefs(worldMapStore);
  const { jumpTo } = worldMapStore;
  const worldPartyStore = useWorldPartyStore();
  const { party } = worldPartyStore;
  const worldQuestsStore = useWorldQuestsStore();
  const { questProgressMap, quests } = storeToRefs(worldQuestsStore);
  const worldScreenStore = useWorldScreenStore();
  const { screenKind } = storeToRefs(worldScreenStore);
  const worldSessionStore = useWorldSessionStore();
  const worldTablesStore = useWorldTablesStore();
  const { gameText, materialDataMap, nameText } = storeToRefs(worldTablesStore);
  const { inventory, wallet } = storeToRefs(worldSessionStore);
  const options: Except<WorldDevHandleOptions, "devRegistry" | "inputTarget"> = {
    body,
    catalogue: worldTablesStore.catalogue,
    getCharacterName,
    getGameClock,
    getInventory: () => inventory.value,
    getKills: () => archiveKillsMap.value,
    getLandmarks: () => jumpLandmarks.value,
    getQuestProgressMap: () => questProgressMap.value,
    getQuests: () => quests.value,
    getScreenKind: () => screenKind.value,
    getWallet: () => wallet.value,
    getWeather,
    itemTables: { gameText: gameText.value, materialDataMap: materialDataMap.value, nameText: nameText.value },
    jumpTo,
    party,
  };

  useDevRegistration({
    createHandle: () => ({
      commands: [
        createBagCommand(options),
        createHealCommand(options),
        createHoldCommand({
          onFrame: (listener) => {
            frameListeners.add(listener);
          },
          target: inputTarget,
        }),
        createKillsCommand(options),
        createQuestCommand(options),
        createScreenCommand(options),
        createStateCommand(options),
        createTeleportCommand(options),
        createTimeCommand(options),
        createTimescaleCommand(options),
      ],
      scenarios: DEV_SCENARIOS,
      variables: [],
    }),
    devRegistry,
  });

  register(WorldFrameSlot.Holds, ({ delta }) => {
    for (const listener of frameListeners) listener(delta);
  });
};
