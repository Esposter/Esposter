<script setup lang="ts">
import type { GameText } from "genshin-text";

import MailScreenConfirm from "#src/components/Mail/Screen/Confirm/Index.vue";
import { MailMark } from "#src/models/mail/MailMark";
import { MailMarkPathMap } from "#src/services/mail/MailMarkPathMap";
import { GameButton, GameButtonKind } from "genshin-interface";
import { GameTextKey } from "genshin-text";

interface Props {
  // The game's words in the reader's language
  gameText: GameText;
  // Whether a read mail is there to delete, without which the Delete Read pill is disabled
  hasDeletableMail: boolean;
}

defineProps<Props>();
const emit = defineEmits<{ deleteRead: [] }>();
// Delete Read asks first, and its owner hears of it only once the player confirms
const isConfirming = ref(false);
</script>

<template>
  <!-- The Delete Read pill and the dialog its press asks first, which sits over the screen and emits the delete once the
    player confirms. The pill is disabled while no read mail is there to delete -->
  <MailScreenConfirm
    v-if="isConfirming"
    aria-modal="true"
    :aria-label="gameText[GameTextKey.MailDeleteRead]"
    :cancel-label="gameText[GameTextKey.Cancel]"
    :confirm-label="gameText[GameTextKey.Confirm]"
    :text="gameText[GameTextKey.MailDeleteReadConfirm]"
    title=""
    @cancel="isConfirming = false"
    @confirm="() => {
      isConfirming = false;
      emit('deleteRead');
    }"
  />
  <GameButton
    class="delete-read pill-disc"
    :disabled="!hasDeletableMail"
    :kind="GameButtonKind.Pill"
    tip=""
    @click="isConfirming = true"
  >
    <svg class="mark mark-trash" viewBox="0 0 22 28" aria-hidden="true">
      <path :d="MailMarkPathMap[MailMark.Trash]" />
    </svg>
    {{ gameText[GameTextKey.MailDeleteRead] }}
  </GameButton>
</template>

<style scoped>
/* The Delete Read pill's place on the bottom row, beside Claim All, at the reference's own pixels */
.mail-screen .delete-read {
  top: calc(var(--unit) * 996);
  left: calc(var(--unit) * 352);
  width: calc(var(--unit) * 215);
  padding-left: calc(var(--unit) * 50);
}

.mark {
  position: absolute;
  overflow: visible;
}

.mark-trash {
  z-index: 1;
  top: calc(var(--unit) * 14);
  left: calc(var(--unit) * 18);
  width: calc(var(--unit) * 22);
  height: calc(var(--unit) * 28);
  fill: rgb(212 89 98);
}
</style>

<style scoped src="../../../../styles/mailScreen.css"></style>
