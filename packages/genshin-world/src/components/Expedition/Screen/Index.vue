<script setup lang="ts">
import type { Expedition } from "#src/models/expedition/Expedition";
import type { ExpeditionContext } from "#src/models/expedition/ExpeditionContext";
import type { ExpeditionLimitAdd } from "#src/models/expedition/ExpeditionLimitAdd";
import type { ExpeditionPassive } from "#src/models/expedition/ExpeditionPassive";
import type { ExpeditionPlace } from "#src/models/expedition/ExpeditionPlace";
import type { Inventory } from "#src/models/inventory/Inventory";
import type { ItemCategoryRoomMap } from "#src/models/inventory/ItemCategoryRoomMap";
import type { MaterialData } from "#src/models/inventory/MaterialData";
import type { Wallet } from "#src/models/inventory/Wallet";
import type { ExpeditionCharacter, ExpeditionNation, ExpeditionPin, ExpeditionPlaceDetail } from "genshin-interface";
import type { GameText } from "genshin-text";

import { checkIsExpeditionPlaceOpen } from "#src/services/expedition/checkIsExpeditionPlaceOpen";
import { checkIsExpeditionReturned } from "#src/services/expedition/checkIsExpeditionReturned";
import { claimExpedition } from "#src/services/expedition/claimExpedition";
import { computeExpeditionHours } from "#src/services/expedition/computeExpeditionHours";
import { computeExpeditionLimit } from "#src/services/expedition/computeExpeditionLimit";
import { computeExpeditionPassives } from "#src/services/expedition/computeExpeditionPassives";
import { removeExpedition } from "#src/services/expedition/removeExpedition";
import { sendExpedition } from "#src/services/expedition/sendExpedition";
import { getItemDefinition } from "#src/services/inventory/getItemDefinition";
import { ConfirmDialog, ExpeditionActionKind, ExpeditionScreen, GameScreen } from "genshin-interface";
import { fillGameTextValues, GameTextKey } from "genshin-text";
import { computed, ref } from "vue";

interface Props {
  adventureRank: number;
  // The expedition talents each character has unlocked, by character id, which shorten its expeditions and add to their
  // Rewards
  characterExpeditionPassives: ReadonlyMap<number, readonly ExpeditionPassive[]>;
  // The characters the picker lists, each by its id and its name in the reader's language
  characters: { id: number; name: string }[];
  completedQuestIds: ReadonlySet<string>;
  // The characters who are down, whom no expedition is sent with
  downCharacterIds: ReadonlySet<number>;
  // The Adventure Rank steps of the expedition limit, from the game's player level table
  expeditionLimitAdds: ExpeditionLimitAdd[];
  gameText: GameText;
  itemRooms: ItemCategoryRoomMap;
  // The game's material table by item id, whose rarity colours each reward's slot
  materialDataMap: ReadonlyMap<number, MaterialData>;
  // The names of the items in the reader's language, by their game text ids
  nameText: Readonly<Record<string, string>>;
  // The moment the expeditions are read at, so each one's return is read from this moment
  now: Temporal.Instant;
  // Each place's pin at 1080 high in the frame, by its id; a place with no position is not drawn
  pinPositions: ReadonlyMap<number, { x: number; y: number }>;
  // Mondstadt's expedition places as the game's tables hold them
  places: ExpeditionPlace[];
  // The world's seeded random source, which each claim's counts are drawn from
  random: () => number;
  // The scene points of the Statues of The Seven the player has resonated with, which the places they open name
  unlockedStatuePointIds: ReadonlySet<number>;
}

const expeditions = defineModel<Expedition[]>("expeditions", { required: true });
const inventory = defineModel<Inventory>("inventory", { required: true });
const wallet = defineModel<Wallet>("wallet", { required: true });
const hours = defineModel<number>("hours", { default: 0 });
const isPicking = defineModel<boolean>("isPicking", { default: false });
const place = defineModel<number | undefined>("place");
const {
  adventureRank,
  characterExpeditionPassives,
  characters,
  completedQuestIds,
  expeditionLimitAdds,
  gameText,
  materialDataMap,
  nameText,
  now,
  pinPositions,
  places,
  unlockedStatuePointIds,
} = defineProps<Props>();
const emit = defineEmits<{ close: [] }>();
const nation = ref(gameText[GameTextKey.Mondstadt]);
// The expedition context read off the player's progress now, the character on the send added where one is sent
const context = computed<ExpeditionContext>(() => ({
  adventureRank,
  completedQuestIds,
  expeditionLimit: computeExpeditionLimit(adventureRank, expeditionLimitAdds),
  isCharacterDown: false,
  now,
  unlockedStatuePointIds,
}));
const openPins = computed(() =>
  places.flatMap((candidate) => {
    const position = pinPositions.get(candidate.id);
    return position && checkIsExpeditionPlaceOpen(candidate, context.value) ? [{ place: candidate, position }] : [];
  }),
);
const openPlaces = computed(() => openPins.value.map(({ place: openPlace }) => openPlace));
const getExpeditionAt = (placeId: number): Expedition | undefined =>
  expeditions.value.find((expedition) => expedition.placeId === placeId);
const getOpenPlaceAt = (placeId: number): ExpeditionPlace | undefined =>
  openPlaces.value.find(({ id }) => id === placeId);
const pickedPlace = computed(() => (place.value === undefined ? undefined : getOpenPlaceAt(place.value)));
const pickedExpedition = computed(() => (pickedPlace.value ? getExpeditionAt(pickedPlace.value.id) : undefined));
// The length a send takes, which the picker opens on: the length picked while the place offers it, else its first
const pickedHours = computed(() => computeExpeditionHours(pickedPlace.value?.durations ?? [], hours.value));
// An expedition returned is claimed and one still out is recalled; a place with none out is sent a character.
// The talents of the character sent shorten the time it takes in the place's region, so the return is read with them
const getActionKind = (expeditionPlace: ExpeditionPlace, expedition: Expedition | undefined): ExpeditionActionKind => {
  if (!expedition) return ExpeditionActionKind.Send;
  // A duration retired since departure can still be recalled, even after its return time.
  if (!expeditionPlace.durations.some((duration) => duration.hours === expedition.hours))
    return ExpeditionActionKind.Recall;
  const { timeReductionPercent } = computeExpeditionPassives(
    characterExpeditionPassives.get(expedition.characterId) ?? [],
    expeditionPlace.region,
    expedition.hours,
  );
  return checkIsExpeditionReturned(expedition, now, timeReductionPercent)
    ? ExpeditionActionKind.Claim
    : ExpeditionActionKind.Recall;
};
const actionKindLabelMap: Record<ExpeditionActionKind, string> = {
  [ExpeditionActionKind.Claim]: gameText[GameTextKey.ExpeditionClaim],
  [ExpeditionActionKind.Recall]: gameText[GameTextKey.ExpeditionRecall],
  [ExpeditionActionKind.Send]: gameText[GameTextKey.ExpeditionSelectCharacter],
};
const pins = computed<ExpeditionPin[]>(() =>
  openPins.value.map(({ place: { id, nameTextId }, position: { x, y } }) => ({
    awayLabel: getExpeditionAt(id) ? gameText[GameTextKey.ExpeditionExploring] : "",
    id,
    label: gameText[nameTextId],
    x,
    y,
  })),
);
const detail = computed<ExpeditionPlaceDetail | undefined>(() => {
  const picked = pickedPlace.value;
  if (!picked) return undefined;
  const expedition = pickedExpedition.value;
  const actionKind = getActionKind(picked, expedition);
  const previewHours = expedition?.hours ?? pickedHours.value;
  const duration = picked.durations.find(({ hours: durationHours }) => durationHours === previewHours);
  return {
    actionKind,
    actionLabel: actionKindLabelMap[actionKind],
    description: gameText[picked.descriptionTextId],
    durations: expedition
      ? []
      : picked.durations.map(({ hours: durationHours }) => ({
          hours: durationHours,
          label: fillGameTextValues(gameText[GameTextKey.ExpeditionDurationHours], durationHours),
        })),
    id: picked.id,
    name: gameText[picked.nameTextId],
    rewards: (duration?.items ?? []).map(({ itemId, maxCount, minCount }) => {
      const { name, rarity } = getItemDefinition(itemId, nameText, materialDataMap);
      return { countLabel: `${minCount}~${maxCount}`, label: name, rarity };
    }),
    statusLabel: expedition ? gameText[GameTextKey.ExpeditionExploring] : "",
  };
});
const pickerCharacters = computed<ExpeditionCharacter[]>(() =>
  characters.map(({ id, name }) => ({
    bonusLabel: gameText[GameTextKey.ExpeditionNoBonus],
    id,
    label: name,
    statusLabel: expeditions.value.some((expedition) => expedition.characterId === id)
      ? gameText[GameTextKey.ExpeditionExploring]
      : "",
  })),
);
const nations = computed<ExpeditionNation[]>(() => [{ hasAlert: false, name: gameText[GameTextKey.Mondstadt] }]);
// The place whose expedition a recall press asks about first, held until the dialog's confirm recalls it or its
// Cancel keeps it
const recallPlaceId = ref<number>();
// The dialog's confirm takes the expedition away and forfeits its reward, so the removal runs from the dialog
// And not from the press
const confirmRecall = (): void => {
  const recalledPlace = places.find(({ id }) => id === recallPlaceId.value);
  const expedition = recalledPlace && getExpeditionAt(recalledPlace.id);
  // An expedition that came back while the dialog was open is claimed, not recalled
  if (recalledPlace && expedition && getActionKind(recalledPlace, expedition) === ExpeditionActionKind.Recall)
    expeditions.value = removeExpedition(expeditions.value, expedition.characterId);
  recallPlaceId.value = undefined;
};
</script>

<template>
  <!-- The expedition screen opened over the world by Katheryne's talk: the places open to Mondstadt's map as pins with
       the expedition away from each, the picked place's panel and its action, and the character picker a send opens -->
  <GameScreen role="dialog" aria-modal="true" :aria-label="gameText[GameTextKey.ExpeditionTitle]">
    <!-- A send takes the character picked on the place's duration, a recall asks first and then takes the expedition
         away, and a claim takes its reward into the bag and the wallet when the bag takes every item whole -->
    <ExpeditionScreen
      v-model:nation="nation"
      v-model:is-picking="isPicking"
      v-model:place="place"
      :character-title="gameText[GameTextKey.ExpeditionCharacterSelection]"
      :characters="pickerCharacters"
      :close-label="gameText[GameTextKey.Back]"
      :detail
      :hours="pickedHours"
      :limit-label="
        fillGameTextValues(gameText[GameTextKey.ExpeditionLimit], expeditions.length, context.expeditionLimit)
      "
      :nations
      :pins
      :rewards-label="gameText[GameTextKey.ExpeditionRewards]"
      :title="gameText[GameTextKey.ExpeditionTitle]"
      @claim="(placeId) => {
        const target = getOpenPlaceAt(placeId);
        const expedition = getExpeditionAt(placeId);
        if (!target || !expedition) return;
        const claimed = claimExpedition(
          expeditions,
          expedition.characterId,
          target,
          inventory,
          wallet,
          nameText,
          materialDataMap,
          now,
          random,
          itemRooms,
          characterExpeditionPassives.get(expedition.characterId) ?? [],
        );
        if (!claimed) return;
        expeditions = claimed.expeditions;
        inventory = claimed.inventory;
        wallet = claimed.wallet;
      }"
      @update:hours="(durationHours) => (hours = durationHours)"
      @close="emit('close')"
      @recall="(placeId) => (recallPlaceId = placeId)"
      @send="(placeId, characterId, sentHours) => {
        const target = getOpenPlaceAt(placeId);
        if (!target) return;
        const sent = sendExpedition(expeditions, characterId, target, sentHours, {
          ...context,
          isCharacterDown: downCharacterIds.has(characterId),
        });
        if (sent) expeditions = sent;
      }"
    />
    <ConfirmDialog
      v-if="recallPlaceId !== undefined"
      aria-modal="true"
      :aria-label="gameText[GameTextKey.ExpeditionRecall]"
      :cancel-label="gameText[GameTextKey.Cancel]"
      :confirm-label="gameText[GameTextKey.Confirm]"
      :text="gameText[GameTextKey.ExpeditionRecallConfirm]"
      title=""
      @cancel="recallPlaceId = undefined"
      @confirm="confirmRecall()"
    />
  </GameScreen>
</template>
