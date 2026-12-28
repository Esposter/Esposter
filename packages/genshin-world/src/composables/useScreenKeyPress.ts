import { checkIsFieldTarget } from "#src/services/input/checkIsFieldTarget";
import { useEventListener } from "@vueuse/core";

// Screens handle shortcuts before the next world frame. Leave typing to the field and act once per press.
export const useScreenKeyPress = (onPress: (code: string) => void) => {
  useEventListener("keydown", (event) => {
    if (event.repeat || event.isComposing || checkIsFieldTarget(event.target)) return;
    onPress(event.code);
  });
};
