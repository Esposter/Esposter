<script setup lang="ts">
import GameButton from "#src/components/GameButton/Index.vue";
import { GameButtonKind } from "#src/models/GameButtonKind";

interface Props {
  // The way out of the dialog, which leaves things as they are, in the reader's language
  cancelLabel: string;
  // The button that does what the dialog asks, in the reader's language
  confirmLabel: string;
  // Whether the dialog sits in the flow of the content it is placed in, rather than over the screen
  isInline?: true | undefined;
  // The text the dialog asks the player to read before it acts, in the reader's language
  text: string;
  // The line over the text, "" for none
  title: string;
}

defineProps<Props>();
const emit = defineEmits<{ cancel: []; confirm: [] }>();
</script>

<template>
  <!-- The confirm dialog a choice asks first, with its text, its way out and the button that does it. It sits over the
    screen, or inline where the content it is placed in holds it -->
  <section :class="isInline ? 'confirm-inline' : 'confirm'" role="dialog">
    <p v-if="title" class="confirm-title">{{ title }}</p>
    <p class="confirm-text">{{ text }}</p>
    <GameButton class="cancel" :kind="GameButtonKind.Pill" tip="" @click="emit('cancel')">
      {{ cancelLabel }}
    </GameButton>
    <GameButton class="confirm-button" :kind="GameButtonKind.Pill" tip="" @click="emit('confirm')">
      {{ confirmLabel }}
    </GameButton>
  </section>
</template>

<style scoped>
/* The words are white on the dialog's own box, drawn here rather than left to the screen that places it */
.confirm,
.confirm-inline {
  color: #fff;
}

.confirm-inline {
  margin-top: calc(var(--unit) * 24);
}

.confirm-title {
  margin: 0 0 calc(var(--unit) * 12);
  font-size: calc(var(--unit) * 30);
}

.confirm-text {
  margin: 0 0 calc(var(--unit) * 12);
  font-size: calc(var(--unit) * 24);
  white-space: pre-line;
}
</style>

<style scoped src="../../styles/confirmDialog.css"></style>
