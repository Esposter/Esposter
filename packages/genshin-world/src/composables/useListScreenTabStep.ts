import { useScreenKeyPress } from "#src/composables/useScreenKeyPress";
import {
  LIST_SCREEN_TAB_NEXT_CODE,
  LIST_SCREEN_TAB_PREVIOUS_CODE,
  LIST_SCREEN_TAB_STEP_EVENT,
} from "#src/services/menu/constants";
import { useEventListener } from "@vueuse/core";

// Q and E step a list screen's tab one place along, held at the first and the last.
// The screen gives its open tab's index and its tab count, and is handed the index a step lands on to select.
// A gamepad's bumpers step it through the same handler, by the step event the menu navigation dispatches.
// The stepping is returned, so the screen's own controls that move the same way land on the same tab
export const useListScreenTabStep = (
  getTabIndex: () => number,
  getTabCount: () => number,
  selectTab: (tabIndex: number) => void,
) => {
  const getSteppedTabIndex = (step: number): number => Math.min(Math.max(getTabIndex() + step, 0), getTabCount() - 1);
  const stepTab = (step: number) => {
    selectTab(getSteppedTabIndex(step));
  };
  useScreenKeyPress((code) => {
    if (code === LIST_SCREEN_TAB_NEXT_CODE) stepTab(1);
    else if (code === LIST_SCREEN_TAB_PREVIOUS_CODE) stepTab(-1);
  });
  useEventListener(window, LIST_SCREEN_TAB_STEP_EVENT, (event) => {
    if (event instanceof CustomEvent && typeof event.detail === "number") stepTab(event.detail);
  });
  return getSteppedTabIndex;
};
