import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import WorldWindrise from "#src/components/World/Windrise/Index.vue";
import { BodyType } from "#src/models/character/BodyType";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { readCharacterMesh } from "#src/services/character/readCharacterMesh";
import { readCharacterPackReaders } from "#src/services/character/readCharacterPackReaders";
import { readEnemyTables } from "#src/services/enemy/readEnemyTables";
import { mountScene } from "#src/services/scene/mountScene.fixture";
import { getServerNow } from "#src/services/time/getServerNow";
import { readWindriseData } from "#src/services/windrise/readWindriseData";
import { BodyTypeLocomotionMap } from "#src/services/world/locomotion/BodyTypeLocomotionMap";
import { readCatalogue } from "#src/services/world/readCatalogue";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { createGrassTrail, createLandmarkCollider, QualityTier } from "genshin-engine";
import { Object3D, Vector3 } from "three";
import { assert, describe, expect, test, vi } from "vitest";
import { h, nextTick } from "vue";

// The mesh read is spied on, not replaced, so the test awaits the read the field's model starts from its real pack
vi.mock(import("#src/services/character/readCharacterMesh"), { spy: true });

describe("windriseScene", () => {
  test("the field's character is drawn with its party pack, in the object the body stands in", async () => {
    expect.hasAssertions();

    startTestWorldSession({ gameDataBaseUrl: GAME_DATA_LOCAL_BASE_URL });
    // The workers stand in for the app's, and never answer, so the terrain never settles the world and the field's
    // Character is drawn from the pack alone
    const workerUrl = URL.createObjectURL(new Blob(["self.onmessage = () => {};"], { type: "text/javascript" }));
    const body = new Object3D();
    const { screen } = await mountScene(
      h(WorldWindrise, {
        activeCharacterId: TRAVELER_CHARACTER_ID,
        bossDefeatMap: new Map(),
        bountyTrailEnds: [],
        catalogue: await readCatalogue(GAME_DATA_LOCAL_BASE_URL),
        characterBody: body,
        characterIdPackReaderMap: await readCharacterPackReaders(GAME_DATA_LOCAL_BASE_URL),
        characterLocomotion: BodyTypeLocomotionMap[BodyType.MediumFemale],
        createRegionRecordWorker: () => new Worker(workerUrl),
        createTerrainWorker: () => new Worker(workerUrl),
        enemyMap: new Map(),
        enemyRespawnMap: new Map(),
        enemyTables: await readEnemyTables(GAME_DATA_LOCAL_BASE_URL),
        fishingProps: {},
        fishingScene: {},
        frostbearingTreePlaces: [],
        gameDataBaseUrl: GAME_DATA_LOCAL_BASE_URL,
        getAntiColdRatio: () => 0,
        getCurrentGroundHeight: () => 0,
        getGroundHeight: () => 0,
        getMaxHealth: () => undefined,
        getPhase: () => undefined,
        getWaterLevel: () => 0,
        getWorldNow: () => getServerNow(0),
        grassTrail: createGrassTrail(),
        interactables: [],
        isHeld: false,
        isPaused: false,
        isStormRestored: false,
        kitEffectState: { effects: [] },
        landmarkCollider: createLandmarkCollider(),
        lastTeleportAts: new Map(),
        materialSources: [],
        miningOutcropPlaces: [],
        oculusPlaces: [],
        origin: new Vector3(),
        outcropCamps: [],
        qualityTier: QualityTier.Low,
        questClueTargetIds: [],
        questTargetId: "",
        regionDataBaseUrl: "regions",
        sceneExportBaseUrl: "",
        seelies: [],
        trounceBlossoms: new Map(),
        wildlifeList: [],
        windriseData: await readWindriseData(GAME_DATA_LOCAL_BASE_URL),
        worldLevel: 0,
        worldLevelRows: [],
      }),
    );
    // The model is read as the field's character mounts, so its read is the first call the spy holds
    const [characterMeshRead] = vi.mocked(readCharacterMesh).mock.results;
    assert.exists(characterMeshRead);
    const characterMeshResult: Awaited<ReturnType<typeof readCharacterMesh>> = await characterMeshRead.value;
    await nextTick();

    const characterMesh = characterMeshResult.match(
      (mesh) => mesh,
      (error) => {
        throw error;
      },
    );

    expect(body.children).toStrictEqual([characterMesh]);

    await screen.unmount();
    URL.revokeObjectURL(workerUrl);
  });
});
