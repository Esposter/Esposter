/* oxlint-disable vitest/prefer-import-in-mock -- limit: a partial fake: the typed state machine has members this test
   never reads; A partial fake: the typed store has members this test never reads; A partial fake: the typed module
   would load Phaser and its full store type */
import type { SceneWithPlugins } from "vue-phaserjs";

import { Save } from "#shared/models/dungeons/data/Save";
import { MonsterKey } from "#shared/models/dungeons/keys/MonsterKey";
import { Monster } from "#shared/models/dungeons/monster/Monster";
import { CaptureResult } from "#src/models/dungeons/item/CaptureResult";
import { StateName } from "#src/models/dungeons/state/battle/StateName";
import { createCaptureResult } from "#src/services/dungeons/item/createCaptureResult";
import { CatchMonster } from "#src/services/dungeons/state/battle/states/CatchMonster";
import { createSceneWithPlugins } from "#src/services/phaser/createSceneWithPlugins.test";
import { useEnemyStore } from "#src/store/dungeons/battle/enemy";
import { useDungeonsStore } from "#src/store/dungeons/index";
import { prettify } from "#src/util/text/prettify";
import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, test, vi } from "vitest";

const { setState, showMessages } = vi.hoisted(() => ({
  setState: vi.fn<(stateName: StateName) => Promise<void>>(() => Promise.resolve()),
  showMessages: vi.fn<(scene: SceneWithPlugins, messages: string[]) => Promise<void>>(() => Promise.resolve()),
}));

// The state machine holds every battle state, and the dialog is UI over the scene, so only their calls are recorded
vi.mock("#src/services/dungeons/scene/battle/battleStateMachine", () => ({ battleStateMachine: { setState } }));
vi.mock("#src/store/dungeons/battle/dialog", () => ({ useBattleDialogStore: () => ({ showMessages }) }));

// The ball's flight and the monster's fall are Phaser tweens, and the outcome the ball is thrown for is decided by the
// Capture roll, which is tested apart
vi.mock(import("#src/services/dungeons/item/animateThrowBall"), () => ({ animateThrowBall: () => Promise.resolve() }));
vi.mock(import("#src/services/dungeons/scene/battle/monster/animateMonsterDeath"), () => ({
  animateMonsterDeath: () => Promise.resolve(),
}));
vi.mock(import("#src/services/dungeons/item/createCaptureResult"), () => ({
  createCaptureResult: vi.fn<() => CaptureResult>(() => CaptureResult.Failure),
}));

// The dungeons store imports Phaser, which cannot initialise under the test environment
/* oxlint-disable-next-line vitest/prefer-import-in-mock -- runtime: a partial fake, since the typed module would load
   Phaser and its full store type */
vi.mock("#src/store/dungeons/index", () => import("#src/store/dungeons/index.test"));

describe("catchMonster", () => {
  const scene = createSceneWithPlugins();
  const wildMonsterName = prettify(MonsterKey.Iguanignite);

  beforeEach(() => {
    setActivePinia(createPinia());
    const dungeonsStore = useDungeonsStore();
    const { save } = storeToRefs(dungeonsStore);
    save.value = new Save();
    const enemyStore = useEnemyStore();
    const { activeMonster } = storeToRefs(enemyStore);
    activeMonster.value = new Monster(MonsterKey.Iguanignite);
    setState.mockClear();
    showMessages.mockClear();
  });

  test("a near miss says the capture almost worked before the monster breaks free", async () => {
    expect.hasAssertions();

    vi.mocked(createCaptureResult).mockReturnValueOnce(CaptureResult.NearMiss);
    await CatchMonster.onEnter?.(scene);

    expect(showMessages).toHaveBeenCalledWith(scene, [
      `You almost caught ${wildMonsterName}!`,
      `Wild ${wildMonsterName} breaks free!`,
    ]);
    expect(setState).toHaveBeenCalledWith(StateName.EnemyInput);
  });

  test("a failed capture only says the monster breaks free", async () => {
    expect.hasAssertions();

    vi.mocked(createCaptureResult).mockReturnValueOnce(CaptureResult.Failure);
    await CatchMonster.onEnter?.(scene);

    expect(showMessages).toHaveBeenCalledWith(scene, [`Wild ${wildMonsterName} breaks free!`]);
    expect(setState).toHaveBeenCalledWith(StateName.EnemyInput);
  });
});
