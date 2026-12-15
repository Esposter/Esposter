import { useWorldRecordsStore } from "#src/store/session/records";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { storeToRefs } from "pinia";

// The records a world screen shows, the screen it closes and reads the kind of, and the bag, the wallet and the world's
// Clock with the game's words and item maps it displays. Every screen over the world reads these the same way, so they
// Are read here rather than in each screen; a screen's own store stays with the screen.
export const useWorldScreenContext = () => {
  const worldRecordsStore = useWorldRecordsStore();
  const { records } = storeToRefs(worldRecordsStore);
  const worldScreenStore = useWorldScreenStore();
  const { closeScreen } = worldScreenStore;
  const { screenKind } = storeToRefs(worldScreenStore);
  const worldSessionStore = useWorldSessionStore();
  const { getWorldNow, setInventory, setWallet } = worldSessionStore;
  const { inventory, wallet, worldNow } = storeToRefs(worldSessionStore);
  const worldTablesStore = useWorldTablesStore();
  const { gameText, itemRooms, materialDataMap, nameText } = storeToRefs(worldTablesStore);
  return {
    closeScreen,
    gameText,
    getWorldNow,
    inventory,
    itemRooms,
    materialDataMap,
    nameText,
    records,
    screenKind,
    setInventory,
    setWallet,
    wallet,
    worldNow,
  };
};
