import { LOADING_STALL_WARNING_SECONDS } from "#shared/services/genshin/constants";

interface LoadingSteps {
  isLoaded: boolean;
  isOpeningShown: boolean;
  isPacksHeld: boolean;
  isReady: boolean;
  isSaveLoaded: boolean;
}
// The warning a stall timer logs for a step still unfinished when the wait is up
const warnStall = (step: string): void => {
  console.warn(`The loading screen has waited ${LOADING_STALL_WARNING_SECONDS} seconds on ${step}`);
};
// The loading screen's stall warning, a diagnostic only: while the opening shows, each step still unfinished when the
// Warning time is up is logged by name, so a stall says what it waits on. Started at the door, the request that
// Releases the world's held session, so the title's wait is never named and a step still unfinished then is timed from
// It. The save and the world's two steps are named; the character packs have their own timer, started at their request.
// Nothing is skipped or fallen back to, so the world's absence stays as it was
export const useLoadingStallWarning = (isDoorOpened: Ref<boolean>, readSteps: () => LoadingSteps) => {
  // The stall warning's wait, which both timers below are set for
  const stallWarningMs = Temporal.Duration.from({ seconds: LOADING_STALL_WARNING_SECONDS }).total("milliseconds");
  const { start: startStallWarning } = useTimeoutFn(
    () => {
      const { isLoaded, isOpeningShown, isPacksHeld, isReady, isSaveLoaded } = readSteps();
      if (!isOpeningShown) return;
      const steps: [string, boolean][] = [["save", isSaveLoaded]];
      if (isPacksHeld && isSaveLoaded) steps.push(["world chunk", isLoaded], ["world ready", isReady]);
      for (const [step, isStepDone] of steps) if (!isStepDone) warnStall(step);
    },
    stallWarningMs,
    { immediate: false },
  );
  watch(
    isDoorOpened,
    () => {
      startStallWarning();
    },
    { once: true },
  );
  // The character packs are timed from the request the opening makes at the title's click, so a player still at the
  // Title is never told that they stall
  const { start: startPacksStallWarning } = useTimeoutFn(
    () => {
      const { isOpeningShown, isPacksHeld } = readSteps();
      if (isOpeningShown && !isPacksHeld) warnStall("character packs");
    },
    stallWarningMs,
    { immediate: false },
  );
  return { startPacksStallWarning };
};
