<script setup lang="ts">
import type { LoginSounds } from "#src/models/login/LoginSounds";
import type { Music } from "genshin-engine";

import { useLoginMusic } from "#src/composables/useLoginMusic";

interface Props {
  // How much of the door's lead is left when it begins to form, which plays its low layer once, anchored to the rise
  doorFormingLeftMs?: number | undefined;
  // Where the hosted game data is read from, whose lock names the music's recordings, which its voices play over their
  // Synthesized notes
  gameDataBaseUrl: string;
  // The door has been clicked open, which plays its sound once
  isDoorOpened: boolean;
  // The login's music as its fit and the parity loops solved it: its playlist, its instruments and its voices
  music: Music;
  // The login's sounds by their names, the door's among them, as its fit matched them among the game's own
  sounds: LoginSounds;
}

const { doorFormingLeftMs, gameDataBaseUrl, isDoorOpened, music, sounds } = defineProps<Props>();
useLoginMusic({
  doorFormingLeftMs: () => doorFormingLeftMs,
  gameDataBaseUrl,
  isDoorOpened: () => isDoorOpened,
  music,
  sounds,
});
</script>

<template></template>
