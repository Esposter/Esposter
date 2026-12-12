import { useWorldRecordsStore } from "#src/store/session/records";
import { useWorldScreenStore } from "#src/store/session/screen";
import { storeToRefs } from "pinia";

// The records a world screen shows and the screen it closes and reads the kind of. Every screen over the world reads
// These the same way, so they are read here rather than in each screen; a screen's own store stays with the screen.
export const useWorldScreenContext = () => {
  const worldRecordsStore = useWorldRecordsStore();
  const { records } = storeToRefs(worldRecordsStore);
  const worldScreenStore = useWorldScreenStore();
  const { closeScreen } = worldScreenStore;
  const { screenKind } = storeToRefs(worldScreenStore);
  return { closeScreen, records, screenKind };
};
