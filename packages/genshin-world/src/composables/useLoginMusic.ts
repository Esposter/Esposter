import type { LoginSounds } from "#src/models/login/LoginSounds";
import type { Music, MusicPlayer } from "genshin-engine";
import type { MaybeRefOrGetter } from "vue";

import { VolumeSetting } from "#src/models/menu/VolumeSetting";
import {
  LOGIN_DOOR_CONTACT_BANDS,
  LOGIN_DOOR_FORMING_BANDS,
  LOGIN_DOOR_SOUND_DELAY_MS,
  LOGIN_EFFECTS_COMPRESSOR_OPTIONS,
  LOGIN_MASTER_LIMITER_OPTIONS,
} from "#src/services/login/constants";
import { getSourceEnded } from "#src/services/login/music/getSourceEnded";
import { loadMusicRecordings } from "#src/services/login/music/loadMusicRecordings";
import { scheduleLoginDoorForming } from "#src/services/login/music/scheduleLoginDoorForming";
import { getStoredChannelGain } from "#src/services/menu/getStoredChannelGain";
import { getSynchronizedFunction } from "@esposter/shared";
import { useEventListener } from "@vueuse/core";
import { createMusicPlayer, createNoiseBuffer, createSoundEffectBuffer } from "genshin-engine";
import { onMounted, onUnmounted, toValue, watch } from "vue";

interface Options {
  // How much of the door's lead is left when it begins to form, which plays its low layer once, anchored to the rise
  doorFormingLeftMs: MaybeRefOrGetter<number | undefined>;
  // Where the hosted game data is read from, whose lock names the music's recordings
  gameDataBaseUrl: string;
  // The door has been clicked open, which plays its sound once
  isDoorOpened: MaybeRefOrGetter<boolean>;
  // The login's music as its fit and the parity loops solved it: its playlist, its instruments and its voices
  music: Music;
  // The login's sounds by their names, the door's among them
  sounds: LoginSounds;
}
// The login's music and its door sounds, played through one audio context from mount until unmount
export const useLoginMusic = ({ doorFormingLeftMs, gameDataBaseUrl, isDoorOpened, music, sounds }: Options) => {
  // The login's music, rendering nothing: its playlist from the start, looping as the game's does, for as long as
  // The Screen shows. The door's layer plays as the door forms, and its sound once the door opens, through the
  // Effects bus's Compressor and the master's limiter as the game's mix passes them, all through one context. The
  // Browser's autoplay Policy may start the context suspended, and then the music waits for the first pointer or key
  // Press anywhere on the Window, and starts there from its beginning. The music starts once its recordings are
  // Decoded, skipping only those that fail, unless the screen has gone by then. Each channel passes
  // The gain its stored volume sets, as the Settings Screen keeps it
  let close: (() => Promise<void>) | undefined;
  let playDoorForming: ((leftMs: number) => void) | undefined;
  let formingEnded: Promise<void> | undefined;
  let playDoorSound: (() => void) | undefined;
  let doorEnded: Promise<void> | undefined;
  onMounted(async () => {
    const context = new AudioContext();
    let isClosed = false;
    const player: { current?: MusicPlayer } = {};
    const musicBus = new GainNode(context, { gain: getStoredChannelGain(VolumeSetting.Music) });
    musicBus.connect(context.destination);
    const doorSound = createSoundEffectBuffer(context, sounds.door);
    const formingNoise = createNoiseBuffer(context, LOGIN_DOOR_FORMING_BANDS);
    const contact = createNoiseBuffer(context, LOGIN_DOOR_CONTACT_BANDS);
    const effectsBus = new DynamicsCompressorNode(context, LOGIN_EFFECTS_COMPRESSOR_OPTIONS);
    effectsBus.connect(new DynamicsCompressorNode(context, LOGIN_MASTER_LIMITER_OPTIONS)).connect(context.destination);
    const sfxBus = new GainNode(context, { gain: getStoredChannelGain(VolumeSetting.Sfx) });
    sfxBus.connect(effectsBus);
    let pendingRise: number | undefined;
    const startFormation = (leftMs: number) => {
      const source = scheduleLoginDoorForming(context, sfxBus, formingNoise, contact, leftMs);
      formingEnded = getSourceEnded(source);
    };
    // The scene keeps moving while autoplay holds the audio clock. Catch up only during the lead.
    playDoorForming = (leftMs) => {
      if (context.state === "running") startFormation(leftMs);
      else pendingRise = performance.now() + leftMs;
    };
    context.onstatechange = () => {
      if (context.state !== "running" || pendingRise === undefined) return;
      const leftMs = pendingRise - performance.now();
      pendingRise = undefined;
      if (leftMs > 0) startFormation(leftMs);
    };
    playDoorSound = () => {
      pendingRise = undefined;
      const source = new AudioBufferSourceNode(context, { buffer: doorSound });
      source.connect(sfxBus);
      source.start(context.currentTime + LOGIN_DOOR_SOUND_DELAY_MS / 1000);
      doorEnded = getSourceEnded(source);
    };
    const resume = getSynchronizedFunction(() => context.resume());
    useEventListener(window, ["pointerdown", "keydown"], async () => {
      if (context.state === "suspended") await resume();
    });
    close = async () => {
      isClosed = true;
      player.current?.stop();
      // Let audible tails finish across the hand-off. A suspended clock cannot deliver an ended event.
      context.onstatechange = null;
      if (context.state === "running" && (formingEnded || doorEnded)) {
        const suspended = new Promise<void>((resolve) => {
          context.onstatechange = () => {
            if (context.state !== "running") resolve();
          };
        });
        await Promise.race([Promise.all([formingEnded, doorEnded]), suspended]);
        context.onstatechange = null;
      }
      if (context.state !== "closed") await context.close();
    };
    const recordingBufferMap = await loadMusicRecordings(context, music, gameDataBaseUrl, (error) => {
      console.error(error);
    });
    if (isClosed) return;
    player.current = createMusicPlayer(context, music, recordingBufferMap, musicBus);
    player.current.start();
  });
  watch(
    () => toValue(doorFormingLeftMs),
    (newDoorFormingLeftMs) => {
      if (newDoorFormingLeftMs !== undefined) playDoorForming?.(newDoorFormingLeftMs);
    },
  );
  watch(
    () => toValue(isDoorOpened),
    (newIsDoorOpened) => {
      if (newIsDoorOpened) playDoorSound?.();
    },
  );
  onUnmounted(async () => {
    await close?.();
  });
};
