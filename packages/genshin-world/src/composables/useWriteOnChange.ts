import { useSceneFrame } from "vue-threejs-headless";

// Whether each input is, by identity, the one at its index in the written copy, with no closure built per frame
const checkSameInputs = (inputs: unknown[], writtenInputs: unknown[]): boolean => {
  for (let index = 0; index < inputs.length; index += 1)
    if (!Object.is(inputs[index], writtenInputs[index])) return false;

  return true;
};
// Writes on a frame's callback whenever its inputs differ, by identity, from the ones it last wrote, so a piece writes
// Only what moved. The reader fills the caller's inputs in place, and returns false for a frame with none: such a frame
// Always writes and clears what was written, so the next frame with inputs writes again. The written copy is made once
// Here, so a frame builds no array. The callback runs at the given priority, as a frame callback does
export const useWriteOnChange = (
  inputs: unknown[],
  readInputs: () => boolean,
  write: () => void,
  priority?: number,
): void => {
  const writtenInputs = [...inputs];
  let isWritten = false;
  useSceneFrame(() => {
    if (!readInputs()) {
      isWritten = false;
      write();
      return;
    }

    if (isWritten && checkSameInputs(inputs, writtenInputs)) return;

    for (let index = 0; index < inputs.length; index += 1) writtenInputs[index] = inputs[index];
    isWritten = true;
    write();
  }, priority);
};
