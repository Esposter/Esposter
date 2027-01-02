<script setup lang="ts">
import type { FriendshipNamecard } from "#src/models/friendship/FriendshipNamecard";
import type { ProfileText } from "#src/models/profile/ProfileText";
import type { GameLanguage, GameText } from "genshin-text";

import { getProfileEntries } from "#src/services/profile/getProfileEntries";
import { readCharacterProfile } from "#src/services/profile/readCharacterProfile";
import { toCharacterProfileEntries } from "#src/services/profile/toCharacterProfileEntries";
import { getResultAsync } from "@esposter/shared";
import { CharacterMenuProfile } from "genshin-interface";
import { GameTextKey } from "genshin-text";
import { computed, shallowRef } from "vue";

interface Props {
  // The character whose Profile tab this is
  avatarId: number;
  friendshipLevel?: number | undefined;
  friendshipNamecards: readonly FriendshipNamecard[];
  // Where the host serves the game's published data, which the profile's record is read from
  gameDataBaseUrl: string;
  // The game's words in the reader's language, the unlock line among them
  gameText: GameText;
  // The reader's language, whose text the profile is read in
  language: GameLanguage;
  // The names the stat tables and namecards cite, in the reader's language, by their text id
  nameText: Readonly<Record<string, string>>;
}

const { avatarId, friendshipLevel, friendshipNamecards, gameDataBaseUrl, gameText, language, nameText } =
  defineProps<Props>();
const profile = shallowRef<ProfileText>();
const entries = computed(() =>
  profile.value
    ? toCharacterProfileEntries(
        getProfileEntries(profile.value),
        friendshipLevel ?? 0,
        gameText[GameTextKey.StoryUnlocksAt],
      )
    : [],
);
const namecardName = computed(() => {
  const card = friendshipNamecards.find(({ characterId }) => characterId === avatarId);
  return card && friendshipLevel !== undefined && friendshipLevel >= card.level
    ? (nameText[card.nameTextId] ?? "")
    : "";
});
getResultAsync(() => readCharacterProfile(gameDataBaseUrl, avatarId, language)).match(
  (text) => {
    profile.value = text;
  },
  (error) => {
    console.error(error);
  },
);
</script>

<template>
  <!-- A level change updates unlocks without resetting the selected entry. -->
  <CharacterMenuProfile :entries :namecard-name />
</template>
