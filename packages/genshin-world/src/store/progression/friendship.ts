import type { FriendshipLevels } from "#src/models/friendship/FriendshipLevels";
import type { FriendshipNamecard } from "#src/models/friendship/FriendshipNamecard";

import { DATA_FETCH_RETRY_MS } from "#src/services/constants";
import { readFriendshipLevels } from "#src/services/friendship/readFriendshipLevels";
import { readFriendshipNamecards } from "#src/services/friendship/readFriendshipNamecards";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { getSynchronizedFunction } from "@esposter/shared";
import { useTimeoutFn } from "@vueuse/core";
import { defineStore } from "pinia";
import { shallowRef } from "vue";

// The Friendship levels and the namecards each character's Friendship opens, read from the hosted game data as the
// World starts. Claims need the levels even when no screen opens to request them again.
export const useWorldFriendshipStore = defineStore("world/friendship", () => {
  const worldSessionStore = useWorldSessionStore();
  const { runInSession } = worldSessionStore;
  const worldTablesStore = useWorldTablesStore();
  // The Friendship Levels a claim's Companionship EXP is kept under, read from the friendship record. A claim waits
  // While they are unread, since the EXP has no top to stop at without them
  const friendshipLevels = shallowRef<FriendshipLevels>();
  const friendshipNamecards = shallowRef<FriendshipNamecard[]>([]);
  // Only the failed table retries. A missing namecard must never delay a claim.
  const useFriendshipRead = <T>(read: (baseUrl: string) => Promise<T>, apply: (record: T) => void) => {
    const { start: retry, stop } = useTimeoutFn(
      () => {
        load();
      },
      DATA_FETCH_RETRY_MS,
      { immediate: false },
    );
    const load = getSynchronizedFunction(() =>
      runInSession(() => read(worldTablesStore.gameDataBaseUrl), apply, retry),
    );
    return { load, stop };
  };
  const levels = useFriendshipRead(readFriendshipLevels, (record) => {
    friendshipLevels.value = record;
  });
  const namecards = useFriendshipRead(readFriendshipNamecards, (record) => {
    friendshipNamecards.value = record;
  });
  const start = () => {
    levels.load();
    namecards.load();
  };
  const stop = () => {
    levels.stop();
    namecards.stop();
    friendshipLevels.value = undefined;
    friendshipNamecards.value = [];
  };

  return { friendshipLevels, friendshipNamecards, start, stop };
});
