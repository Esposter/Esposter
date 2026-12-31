<script setup lang="ts">
import type { InventoryCell } from "#src/models/InventoryCell";

import Amount from "#src/components/InventoryScreen/Amount/Index.vue";
import { GAME_REPLY_HOVER_INK, GAME_ROW_PRESS } from "#src/services/constants";
import { ref } from "vue";

interface Props {
  // The slider's name for assistive tech, the game's "Amount to use" line in the reader's language
  amountLabel: string;
  // The equipment tab's pill that opens the entry's details, in the reader's language
  detailsLabel: string;
  // Whether the bag is in its destroy mode, where a tick chooses an entry for a destroy rather than showing it
  isDestroying: boolean;
  // Whether the entry the detail panel shows has a page of its own, which the Details pill opens
  isDetailed: boolean;
  // Whether the open tab offers the sort, as the weapons' and artifacts' do
  isSortable: boolean;
  // The entry the detail panel shows, whose Use pill shows on a usable one
  selectedCell?: InventoryCell | undefined;
  // The detail panel's button that uses the selected entry, in the reader's language
  useLabel: string;
}

defineProps<Props>();
const emit = defineEmits<{ details: [id: string]; use: [id: string, amount: number, recipientId?: number] }>();
// The amount the Use eats, one until the player picks one. The Index keys this component by the entry it shows, so each
// Entry starts at one, and a Use sets it back to one, since the stack it came from may now hold less than was picked
const amount = ref(1);
const recipientId = ref<number>();
</script>

<template>
  <select
    v-if="selectedCell?.recipients && !isDestroying"
    v-model="recipientId"
    class="recipient"
    :aria-label="selectedCell.recipients.label"
  >
    <option disabled :value="undefined">{{ selectedCell.recipients.label }}</option>
    <option
      v-for="{ id, isDisabled, label } of selectedCell.recipients.options"
      :key="id"
      :disabled="isDisabled"
      :value="id"
    >
      {{ label }}
    </option>
  </select>
  <Amount
    v-if="selectedCell?.amountMaximum && !isDestroying"
    v-model:amount="amount"
    class="amount-picker"
    :amount-label
    :amount-maximum="selectedCell.amountMaximum"
  />
  <button
    v-if="selectedCell?.isUsable && !isDestroying"
    class="use cream-pill-lit"
    :disabled="
      selectedCell.recipients &&
      !selectedCell.recipients.options.some(({ id, isDisabled }) => id === recipientId && !isDisabled)
    "
    type="button"
    @click="
      emit('use', selectedCell.id, amount, recipientId);
      amount = 1;
      recipientId = undefined;
    "
  >
    {{ useLabel }}
  </button>
  <button
    v-if="isDetailed && selectedCell && !isDestroying"
    class="details cream-pill-lit"
    type="button"
    @click="emit('details', selectedCell.id)"
  >
    {{ detailsLabel }}
  </button>
  <span v-else-if="isSortable && !isDestroying" class="details">{{ detailsLabel }}</span>
</template>

<style scoped>
.recipient {
  position: absolute;
  top: calc(var(--unit) * 987);
  left: calc(var(--unit) * 918);
  width: calc(var(--unit) * 356);
  height: calc(var(--unit) * 63);
  padding-inline: calc(var(--unit) * 18);
  border: none;
  border-radius: calc(var(--unit) * 12);
  background: #ece3d8;
  color: v-bind(GAME_REPLY_HOVER_INK);
  font: inherit;
  font-size: calc(var(--unit) * 24);
}

.use:disabled {
  opacity: 0.5;
}

/* The bottom right pill: Use on a usable entry, and on an equipment tab the Details its page opens. Its gold ring stands at its
   left, as the game's controller hint does */
.use,
.details {
  position: absolute;
  top: calc(var(--unit) * 987);
  left: calc(var(--unit) * 1562);
  width: calc(var(--unit) * 226);
  height: calc(var(--unit) * 63);
  box-sizing: border-box;
  padding: 0 0 0 calc(var(--unit) * 30);
  border: none;
  border-radius: calc(var(--unit) * 32);
  background: #ece3d8;
  color: v-bind(GAME_REPLY_HOVER_INK);
  font: inherit;
  font-size: calc(var(--unit) * 26);
  font-weight: 600;
  text-align: center;
}

/* The word's cap height is the game's 23 units, so it sets at 33 and its line stands on the pill's centre */
.details {
  font-size: calc(var(--unit) * 33);
  line-height: calc(var(--unit) * 63);
}

.use::before,
.details::before {
  position: absolute;
  top: 50%;
  left: calc(var(--unit) * 26);
  width: calc(var(--unit) * 24);
  height: calc(var(--unit) * 24);
  box-sizing: border-box;
  border: calc(var(--unit) * 5) solid #b0902c;
  border-radius: 50%;
  content: "";
  transform: translateY(-50%);
}

:is(.use, .details):enabled:is(:active, [data-pressed], [data-interaction-state="Pressed"] *) {
  background-image: linear-gradient(v-bind(GAME_ROW_PRESS), v-bind(GAME_ROW_PRESS));
}

/* The amount picker stands on the Use pill's row to its left, where the foot's Currencies stand at the screen's left
   And nothing else does. Provisional: the bag amount picker's clip, `bag-amount.mkv` in the roadmap's References
   sought list, has yet to show the bag's amount, so its place is measured off the Use pill */
.amount-picker {
  position: absolute;
  top: calc(var(--unit) * 987);
  left: calc(var(--unit) * 1298);
  width: calc(var(--unit) * 240);
  height: calc(var(--unit) * 63);
}
</style>

<style scoped src="../../../styles/creamPillLit.css"></style>
