import { useWorldTablesStore } from "#src/store/session/tables";
import { useWorldGroundStore } from "#src/store/world/ground";

// The ground store started over one flat ground, outside the realm, for a suite that tests a feature
// Standing on it. Called after the session is started, since that makes the Pinia it starts into. The flat ground is
// Windrise's base, which the tables hold, so the tables are filled again with it
export const startTestWorldGround = () => {
  const worldTablesStore = useWorldTablesStore();
  const { getTables, setTables } = worldTablesStore;
  const tables = getTables();
  setTables({
    ...tables,
    windriseData: { ...tables.windriseData, baseGrounds: [{ base: 0, features: [], hills: [] }] },
  });
  const worldGroundStore = useWorldGroundStore();
  worldGroundStore.start({ getIsInHomeRealm: () => false, getLaidRegions: () => [], getRegionWaters: () => [] });
  return worldGroundStore;
};
