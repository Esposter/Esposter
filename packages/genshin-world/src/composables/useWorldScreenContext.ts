import { useWorldPartyStore } from "#src/store/party";
import { useWorldRecordsStore } from "#src/store/records";
import { useWorldScreenStore } from "#src/store/screen";
import { storeToRefs } from "pinia";

// The party's roster, the records and the close a world screen takes from the session beside its own store. The screens
// That read them share this one wiring, so the three are read here rather than in each screen.
export const useWorldScreenContext = () => {
  const worldPartyStore = useWorldPartyStore();
  const { characters } = storeToRefs(worldPartyStore);
  const worldRecordsStore = useWorldRecordsStore();
  const { records } = storeToRefs(worldRecordsStore);
  const worldScreenStore = useWorldScreenStore();
  const { closeScreen } = worldScreenStore;
  return { characters, closeScreen, records };
};
