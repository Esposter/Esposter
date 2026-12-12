import { useSceneFrame } from "vue-threejs-headless";

// Writes on a frame's callback whenever its inputs differ, by identity, from the ones it last wrote, so a piece writes
// Only what moved. Inputs that are undefined mark a frame that always writes, and clear what was written, so the next
// Frame with inputs writes again. The callback runs at the given priority, as a frame callback does
export const useWriteOnChange = (
  getInputs: () => readonly unknown[] | undefined,
  write: () => void,
  priority?: number,
): void => {
  let writtenInputs: readonly unknown[] | undefined;
  useSceneFrame(() => {
    const inputs = getInputs();
    if (!inputs) {
      writtenInputs = undefined;
      write();
      return;
    }

    const previousInputs = writtenInputs;
    if (previousInputs && inputs.every((input, index) => Object.is(input, previousInputs[index]))) return;

    writtenInputs = inputs;
    write();
  }, priority);
};
