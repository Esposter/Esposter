import type { FriendshipNamecard } from "#src/models/friendship/FriendshipNamecard";

import { createMaterialData } from "#src/composables/createMaterialData.test";
import { createTestCharacter } from "#src/composables/createTestCharacter.test";
import { startTestWorldFriendship } from "#src/store/progression/friendship.fixture";
import { startTestWorldParty } from "#src/store/progression/party.fixture";
import { useWorldProfileStore } from "#src/store/progression/profile";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { storeToRefs } from "pinia";
import { describe, expect, test } from "vitest";

describe(useWorldProfileStore, () => {
  test("a namecard the profile lists is one whose item has a row in the materials' table, and its name is that row's", () => {
    expect.hasAssertions();

    const CHARACTER_ID = 1;
    const LISTED_ITEM_ID = 1;
    const UNLISTED_ITEM_ID = 2;
    const NAME_TEXT_ID = "1";
    const NAME = "Listed";
    const namecard = (itemId: number): FriendshipNamecard => ({
      characterId: CHARACTER_ID,
      itemId,
      level: 1,
      nameTextId: 1,
    });
    startTestWorldSession({
      materialDataMap: new Map([[LISTED_ITEM_ID, createMaterialData(LISTED_ITEM_ID)]]),
      nameText: { [NAME_TEXT_ID]: NAME },
    });
    startTestWorldParty({ characters: [createTestCharacter(CHARACTER_ID)] });
    const worldFriendshipStore = startTestWorldFriendship([{ exp: 0, level: 1 }]);
    worldFriendshipStore.friendshipNamecards = [namecard(LISTED_ITEM_ID), namecard(UNLISTED_ITEM_ID)];
    const worldProfileStore = useWorldProfileStore();
    const { profileNamecards } = storeToRefs(worldProfileStore);

    expect(profileNamecards.value).toStrictEqual([{ itemId: LISTED_ITEM_ID, name: NAME }]);
  });
});
