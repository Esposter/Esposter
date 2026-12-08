<script setup lang="ts">
import type { Wallet } from "#src/models/inventory/Wallet";
import type { ResinParam } from "#src/models/originalResin/ResinParam";
import type { GameText } from "genshin-text";

import { Currency } from "#src/models/inventory/Currency";
import { refillOriginalResinWithPrimogems } from "#src/services/originalResin/refillOriginalResinWithPrimogems";
import { regenerateOriginalResin } from "#src/services/originalResin/regenerateOriginalResin";
import { ConfirmDialog, DiscButton } from "genshin-interface";
import { GAME_REPLY_HOVER_INK } from "genshin-interface/constants";
import { fillGameTextValues, GameTextKey } from "genshin-text";
import { computed, shallowRef, watch } from "vue";

interface Props {
  gameText: GameText;
  now: Temporal.Instant;
  // The Original Resin constants of the game, whose cap the top bar counts to
  resinParam: ResinParam;
  wallet: Wallet;
}

const { now, resinParam, wallet } = defineProps<Props>();
const emit = defineEmits<{
  // The wallet after the Original Resin is refilled with Primogems, which the host keeps
  "update:wallet": [wallet: Wallet];
}>();
const originalResin = computed(() => regenerateOriginalResin(wallet, now, resinParam)[Currency.OriginalResin]);
// The refill the plus offers, with the Primogems it takes, or undefined where the game refuses one, which leaves the
// Plus disabled
const refill = computed(() => {
  const refilledWallet = refillOriginalResinWithPrimogems(wallet, now, resinParam);
  if (!refilledWallet) return undefined;

  return { price: wallet[Currency.Primogem] - refilledWallet[Currency.Primogem], wallet: refilledWallet };
});
const isRefillOpen = shallowRef(false);
// A refill the game refuses closes its dialog for real, so the dialog does not reappear unasked
// Once one is offered again
watch(refill, (nextRefill) => {
  if (nextRefill === undefined) isRefillOpen.value = false;
});
// The dialog opens only over a refill the game allows, so the guard narrows the type for the wallet it emits
const confirmRefill = () => {
  if (!refill.value) return;

  emit("update:wallet", refill.value.wallet);
  isRefillOpen.value = false;
};
</script>

<template>
  <p class="resin">
    <span class="hidden-label">{{ gameText[GameTextKey.OriginalResin] }}</span>
    <span>{{ originalResin }}/{{ resinParam.originalResinCap }}</span>
    <DiscButton
      class="plus"
      :disabled="!refill"
      :label="gameText[GameTextKey.ReplenishOriginalResin]"
      :size="32"
      @click="isRefillOpen = true"
    >
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d="M 0 8 H 16 M 8 0 V 16" />
      </svg>
    </DiscButton>
  </p>
  <!-- The dialog sits over the screen, outside the pill that holds the count -->
  <ConfirmDialog
    v-if="refill && isRefillOpen"
    :cancel-label="gameText[GameTextKey.Cancel]"
    :confirm-label="gameText[GameTextKey.Confirm]"
    :text="
      fillGameTextValues(
        gameText[GameTextKey.ReplenishOriginalResinCost],
        refill.price,
        resinParam.primogemResinRestore,
      )
    "
    :title="gameText[GameTextKey.ReplenishOriginalResin]"
    @cancel="isRefillOpen = false"
    @confirm="confirmRefill()"
  />
</template>

<style scoped>
/* The game's top bar shows the count with no name beside it, so the name is kept for a screen reader only */
.hidden-label {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

/* Provisional: the resin counter's place, left of the close button, and its type, until the map top bar clip in the
   roadmap's References sought list measures them. It sits in a dark pill as the reference's top bar does, its middle
   level with the close button's */
.resin {
  position: absolute;
  top: calc(var(--unit) * 26);
  right: calc(var(--unit) * 130);
  display: flex;
  height: calc(var(--unit) * 44);
  box-sizing: border-box;
  align-items: center;
  gap: calc(var(--unit) * 14);
  margin: 0;
  padding: 0 calc(var(--unit) * 18);
  border-radius: calc(var(--unit) * 22);
  background: rgb(24 30 40 / 0.6);
  color: #ece5d7;
  font-size: calc(var(--unit) * 26);
}

/* Provisional: the plus is a light disc 32 units across that overhangs the pill's end by a unit, copied from the
   inventory's top-up, its mark the same ink, until the map top bar clip measures it. A refill the game refuses is faded
   and presses nothing, the game's own look for it provisional until a recording shows one */
.plus {
  margin-right: calc(var(--unit) * -17);
}

.plus svg {
  width: calc(var(--unit) * 16);
  height: calc(var(--unit) * 16);
  fill: none;
  stroke: v-bind(GAME_REPLY_HOVER_INK);
  stroke-width: 3;
}

.plus:disabled {
  opacity: 0.4;
}
</style>
