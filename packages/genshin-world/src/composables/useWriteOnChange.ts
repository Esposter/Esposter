import { takeOne } from "@esposter/shared";
import { useSceneFrame } from "vue-threejs-headless";

// Writes on a frame's callback whenever its inputs differ, by identity, from the ones it last wrote, so a piece writes
// Only what moved. Each input is a getter the composable reads once a frame into a copy it keeps, so a piece declares
// No tuple and copies nothing, and a frame builds no array. A frame that `checkIsGiven` finds false writes and clears
// What was written, so the next frame that finds it true writes again. The callback runs at the given priority
export const useWriteOnChange = (
  inputs: (() => unknown)[],
  write: () => void,
  { checkIsGiven = () => true, priority }: { checkIsGiven?: () => boolean; priority?: number } = {},
): void => {
  const writtenInputs: unknown[] = inputs.map(() => undefined);
  let isWritten = false;
  useSceneFrame(() => {
    if (!checkIsGiven()) {
      isWritten = false;
      write();
      return;
    }

    let isChanged = !isWritten;
    for (let index = 0; index < inputs.length; index += 1) {
      const read = takeOne(inputs, index);
      const input = read();
      if (!Object.is(input, takeOne(writtenInputs, index))) isChanged = true;
      writtenInputs[index] = input;
    }

    if (!isChanged) return;

    isWritten = true;
    write();
  }, priority);
};
