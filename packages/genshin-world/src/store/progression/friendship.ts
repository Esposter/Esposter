import type { FriendshipLevels } from "#src/models/friendship/FriendshipLevels";
import type { FriendshipNamecard } from "#src/models/friendship/FriendshipNamecard";

import { readFriendshipLevels } from "#src/services/friendship/readFriendshipLevels";
import { readFriendshipNamecards } from "#src/services/friendship/readFriendshipNamecards";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { defineStore } from "pinia";
import { shallowRef } from "vue";

// The Friendship levels and the namecards each character's Friendship opens, read from the hosted game data as the
// World starts. Claims need the levels even when no screen opens to request them again.
export const useWorldFriendshipStore = defineStore("world/friendship", () => {
  const worldSessionStore = useWorldSessionStore();
  const { createRetryingRead } = worldSessionStore;
  const worldTablesStore = useWorldTablesStore();
  // The Friendship Levels a claim's Companionship EXP is kept under, read from the friendship record. A claim waits
  // While they are unread, since the EXP has no top to stop at without them
  const friendshipLevels = shallowRef<FriendshipLevels>();
  const friendshipNamecards = shallowRef<FriendshipNamecard[]>([]);
  const levels = createRetryingRead(
    () => readFriendshipLevels(worldTablesStore.gameDataBaseUrl),
    (record) => {
      friendshipLevels.value = record;
    },
  );
  const namecards = createRetryingRead(
    () => readFriendshipNamecards(worldTablesStore.gameDataBaseUrl),
    (record) => {
      friendshipNamecards.value = record;
    },
  );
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
