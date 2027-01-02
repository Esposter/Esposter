import type { DevRegistry } from "#src/models/dev/DevRegistry";
import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { TitledScreenKind } from "#src/models/screen/TitledScreenKind";

import { SESSION_TEST_TIMEOUT_MS } from "#src/components/World/Session/constants.test";
import { createSessionDriver } from "#src/components/World/Session/createSessionDriver.fixture";
import { Currency } from "#src/models/inventory/Currency";
import { InventoryItemKind } from "#src/models/inventory/InventoryItemKind";
import { QuestId } from "#src/models/quest/QuestId";
import { genshinSaveSchema } from "#src/models/save/GenshinSave";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { ScreenRecordKey } from "#src/models/screen/ScreenRecordKey";
import { SCRIPTED_FRAME_MS } from "#src/services/dev/constants";
import { createDevRegistry } from "#src/services/dev/createDevRegistry";
import { stepFramesUntil } from "#src/services/dev/stepFramesUntil";
import {
  EMPTY_CURRENCIES,
  EMPTY_INVENTORY,
  EMPTY_WALLET,
  WEAPON_START_ASCENSION,
  WEAPON_START_EXPERIENCE,
  WEAPON_START_LEVEL,
  WEAPON_START_REFINEMENT,
} from "#src/services/inventory/constants";
import { EMPTY_GENSHIN_SAVE, MAX_TRAVELER_NAME_LENGTH } from "#src/services/save/constants";
import { webGpuAdapter } from "#src/services/scene/webGpuAdapter.fixture";
import { ScreenKindGameTextKeyMap } from "#src/services/screen/ScreenKindGameTextKeyMap";
import { ScreenRecordLoaderMap } from "#src/services/screen/ScreenRecordLoaderMap";
import { useWorldCookingStore } from "#src/store/economy/cooking";
import { useWorldForgeStore } from "#src/store/economy/forge";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { useWorldMapStore } from "#src/store/world/map";
import { useWorldStatuesStore } from "#src/store/world/statues";
import { MILLISECONDS_PER_SECOND } from "@esposter/shared";
import { ENGLISH_GAME_TEXT, GameTextKey } from "genshin-text";
import { storeToRefs } from "pinia";
import { assert, describe, expect, onTestFinished, test, vi } from "vitest";
import { page } from "vitest/browser";
import { nextTick, watch } from "vue";
import { z } from "zod";

// Each click replaces the dialog, so find the button on the current screen and wait for its render.
const clickButton = async (selector: string) => {
  const button = document.querySelector<HTMLButtonElement>(selector);
  assert.exists(button);
  button.click();
  await nextTick();
};

// The three readings a session holds across a save: a quest's step, the defeats the Archive counts and Mora in the
// Wallet
const readHolds = (devRegistry: DevRegistry) => ({
  defeats: devRegistry.run("kills"),
  mora: devRegistry.run(`bag ${Currency.Mora}`),
  questStep: devRegistry.run(`quest ${QuestId.WanderersTrail}`),
});
// A session's registry and its driver, the driver disposed when the case that makes them finishes
const createSession = () => {
  const devRegistry = createDevRegistry();
  const sessionDriver = createSessionDriver(devRegistry);
  onTestFinished(() => sessionDriver.dispose());

  return { devRegistry, sessionDriver };
};
// The value the HUD's Sheer Cold bar reads, which the session writes from the gauge's value each time it changes
const readSheerColdValue = (): number => {
  const bar = document.querySelector<HTMLElement>(".sheer-cold");
  assert.exists(bar);

  return Number(bar.getAttribute("aria-valuenow"));
};
// Whether the character's state line names the area it stands in, the same reading a console line gives
const checkIsStandingIn = (devRegistry: DevRegistry, area: string): boolean => {
  const state = devRegistry.run("state");

  return state.ok && String(state.value).includes(` place=${area} `);
};
// Whether a jump's loading screen still covers the view, which it leaves once its pose is let go
const checkIsLoadingScreenHeld = (): boolean =>
  Boolean(document.querySelector(".teleport-loading:not(.teleport-leave-active)"));

describe.skipIf(!webGpuAdapter)("worldSession", () => {
  const CLIMATE_AREA = "Dragonspine";
  const DESTINATION = "Coatepec Mountain";
  // A wallet holding one Mora, which a save seeds for a case to read back
  const MORA_WALLET = { ...EMPTY_GENSHIN_SAVE.wallet, currencies: { ...EMPTY_CURRENCIES, [Currency.Mora]: 1 } };
  // A save whose bag holds one Dull Blade as a player is given it
  const WEAPON_SAVE: GenshinSave = {
    ...EMPTY_GENSHIN_SAVE,
    inventory: {
      ...EMPTY_GENSHIN_SAVE.inventory,
      items: [
        {
          ascension: WEAPON_START_ASCENSION,
          experience: WEAPON_START_EXPERIENCE,
          id: 0,
          itemId: 11101,
          kind: InventoryItemKind.Weapon,
          level: WEAPON_START_LEVEL,
          quantity: 1,
          refinement: WEAPON_START_REFINEMENT,
        },
      ],
      nextId: 1,
    },
  };

  test(
    "a save the schema refuses fails the script",
    async () => {
      expect.hasAssertions();

      const { sessionDriver } = createSession();
      // A traveler's name one character past the save's bound, which the world carries through as it was saved
      const refusedSave: GenshinSave = {
        ...EMPTY_GENSHIN_SAVE,
        travelerName: "a".repeat(MAX_TRAVELER_NAME_LENGTH + 1),
      };
      const mounted = await sessionDriver.mount(refusedSave);
      const saved = await sessionDriver.save();
      const refusal = genshinSaveSchema.safeParse(refusedSave);

      assert.exists(refusal.error);

      expect(mounted).toStrictEqual({ ok: true });
      expect(saved).toStrictEqual({ error: z.prettifyError(refusal.error), ok: false });
    },
    SESSION_TEST_TIMEOUT_MS,
  );

  test(
    "a save that fails to settle still unmounts the screen",
    async () => {
      expect.hasAssertions();

      const devRegistry = createDevRegistry();
      // A registry that refuses the settle's read, so the save fails before it takes the world's save
      const refusingRegistry: DevRegistry = {
        ...devRegistry,
        run: (line) => (line === "settled" ? { error: " ", ok: false, usage: "" } : devRegistry.run(line)),
      };
      const sessionDriver = createSessionDriver(refusingRegistry);
      onTestFinished(() => sessionDriver.dispose());
      const mounted = await sessionDriver.mount();
      const saved = await sessionDriver.save();
      const kills = devRegistry.run("kills");

      expect(mounted).toStrictEqual({ ok: true });
      expect(saved).toStrictEqual({ error: " ", ok: false });
      // The world's commands leave the registry only once its screen unmounts, so a command still answering here means
      // It did not
      expect(kills).toStrictEqual({ error: "not available here", ok: false, usage: "kills" });
    },
    SESSION_TEST_TIMEOUT_MS,
  );

  test(
    "a store the session stops is empty, so the next mount starts from its own save",
    async () => {
      expect.hasAssertions();

      const { devRegistry, sessionDriver } = createSession();
      // A save holding one Mora, so a second mount that kept the first session's bag would read it where its own save
      // Has none
      const moraSave: GenshinSave = { ...WEAPON_SAVE, wallet: MORA_WALLET };
      const mounted = await sessionDriver.mount(moraSave);
      const firstMora = readHolds(devRegistry).mora;
      // Back from a weapon returns to the bag. Leaving the session must clear both screens.
      const worldScreenStore = useWorldScreenStore(sessionDriver.pinia);
      worldScreenStore.screenKind = ScreenKind.Inventory;
      await nextTick();
      await clickButton("button.details");

      expect(worldScreenStore.screenKind).toBe(ScreenKind.Weapon);

      const firstSaved = await sessionDriver.save();
      // Read from the pinia the screen mounted on, as the app's next mount would find the store
      const worldSessionStore = useWorldSessionStore(sessionDriver.pinia);
      const worldTablesStore = useWorldTablesStore(sessionDriver.pinia);
      const firstStopped = { inventory: worldSessionStore.inventory, wallet: worldSessionStore.wallet };
      const secondMounted = await sessionDriver.mount();
      const secondScreen = worldScreenStore.screenKind;
      const secondMora = readHolds(devRegistry).mora;
      const secondSaved = await sessionDriver.save();
      const secondStopped = { inventory: worldSessionStore.inventory, wallet: worldSessionStore.wallet };

      expect(mounted).toStrictEqual({ ok: true });
      expect(firstMora).toStrictEqual({ ok: true, value: 1 });
      expect(firstSaved).toStrictEqual({ ok: true });
      expect(firstStopped).toStrictEqual({ inventory: EMPTY_INVENTORY, wallet: EMPTY_WALLET });
      expect(() => worldTablesStore.language).toThrowErrorMatchingInlineSnapshot(
        `[NotInitializedError: WorldTablesStore is not initialized]`,
      );
      expect(secondMounted).toStrictEqual({ ok: true });
      expect(secondScreen).toBe(ScreenKind.World);
      expect(secondMora).toStrictEqual({ ok: true, value: 0 });
      expect(secondSaved).toStrictEqual({ ok: true });
      expect(secondStopped).toStrictEqual({ inventory: EMPTY_INVENTORY, wallet: EMPTY_WALLET });
    },
    SESSION_TEST_TIMEOUT_MS,
  );

  test(
    "write the gauge's value into the HUD bar once the character stands in the subzero climate",
    async () => {
      expect.hasAssertions();

      // The gauge fills a point a second in the climate, so a second's frames after the landing leave the bar a value
      const SECOND_FRAMES = Math.round(MILLISECONDS_PER_SECOND / SCRIPTED_FRAME_MS);
      const { devRegistry, sessionDriver } = createSession();
      const mounted = await sessionDriver.mount();
      const teleported = devRegistry.run(`teleport ${CLIMATE_AREA}`);
      const landed = await stepFramesUntil(sessionDriver.frame, () =>
        checkIsStandingIn(devRegistry, CLIMATE_AREA) ? true : undefined,
      );
      const sheerCold = await stepFramesUntil(sessionDriver.frame, readSheerColdValue, SECOND_FRAMES);

      expect(mounted).toStrictEqual({ ok: true });
      expect(teleported).toStrictEqual({ ok: true, value: CLIMATE_AREA });
      expect(landed).toBe(true);
      expect(sheerCold).toBeGreaterThan(0);
    },
    SESSION_TEST_TIMEOUT_MS,
  );

  test(
    "holds a teleport's loading screen until the destination's region has arrived, then lifts it",
    async () => {
      expect.hasAssertions();

      // The frames the view is stepped through held, long enough for the screen to have lifted were it not held
      const HELD_FRAMES = 30;
      const { devRegistry, sessionDriver } = createSession();
      const mounted = await sessionDriver.mount();
      // The destination's region data is held until released, so the ground it lands on has not arrived
      const { promise: released, resolve: release } = Promise.withResolvers<void>();
      const { fetch } = window;
      const fetchSpy = vi.spyOn(window, "fetch").mockImplementation(async (input, init) => {
        if (typeof input !== "string" || !input.endsWith("/natlan.json")) return fetch(input, init);
        await released;
        return fetch(input, init);
      });
      onTestFinished(() => {
        release();
        fetchSpy.mockRestore();
      });
      const teleported = devRegistry.run(`teleport "${DESTINATION}"`);
      const landed = await stepFramesUntil(sessionDriver.frame, () =>
        checkIsStandingIn(devRegistry, DESTINATION) ? true : undefined,
      );
      // Steps the held frames, then reads whether the loading screen still covers the view
      await stepFramesUntil(sessionDriver.frame, () => true, HELD_FRAMES);
      const isHeld = checkIsLoadingScreenHeld();
      release();
      const lifted = await stepFramesUntil(sessionDriver.frame, () => (checkIsLoadingScreenHeld() ? undefined : true));

      expect(mounted).toStrictEqual({ ok: true });
      expect(teleported).toStrictEqual({ ok: true, value: DESTINATION });
      expect(landed).toBe(true);
      expect(isHeld).toBe(true);
      expect(lifted).toBe(true);
    },
    SESSION_TEST_TIMEOUT_MS,
  );

  test(
    "a trip requested as the previous one finishes reaches its own destination under the same cover",
    async () => {
      expect.hasAssertions();

      const { devRegistry, sessionDriver } = createSession();
      const mounted = await sessionDriver.mount();
      const worldMapStore = useWorldMapStore(sessionDriver.pinia);
      const first = devRegistry.run(`teleport ${CLIMATE_AREA}`);
      // Request the next trip before Vue renders the end of the first one.
      const stop = watch(
        () => worldMapStore.jumpPose,
        (pose) => {
          if (pose) return;
          stop();
          devRegistry.run(`teleport "${DESTINATION}"`);
        },
        { flush: "sync" },
      );
      onTestFinished(stop);
      const arrived = await stepFramesUntil(sessionDriver.frame, () =>
        !checkIsLoadingScreenHeld() && checkIsStandingIn(devRegistry, DESTINATION) ? true : undefined,
      );

      expect(mounted).toStrictEqual({ ok: true });
      expect(first).toStrictEqual({ ok: true, value: CLIMATE_AREA });
      expect(arrived).toBe(true);
    },
    SESSION_TEST_TIMEOUT_MS,
  );

  test(
    "a mount over a screen still mounted unmounts that screen, so disposing leaves no command behind",
    async () => {
      expect.hasAssertions();

      const { devRegistry, sessionDriver } = createSession();
      const firstMounted = await sessionDriver.mount();
      const secondMounted = await sessionDriver.mount();
      await sessionDriver.dispose();
      // Only the second screen was ever unmounted by the dispose, so the first one's commands answer here if it was
      // Orphaned
      const kills = devRegistry.run("kills");

      expect(firstMounted).toStrictEqual({ ok: true });
      expect(secondMounted).toStrictEqual({ ok: true });
      expect(kills).toStrictEqual({ error: "not available here", ok: false, usage: "kills" });
    },
    SESSION_TEST_TIMEOUT_MS,
  );

  test(
    "opens the shop over the world as a dialog, with no vendor's goods to read",
    async () => {
      expect.hasAssertions();

      const { sessionDriver } = createSession();
      const mounted = await sessionDriver.mount();
      const worldScreenStore = useWorldScreenStore(sessionDriver.pinia);
      const { screenKind } = storeToRefs(worldScreenStore);
      screenKind.value = ScreenKind.Shop;
      const opened = await stepFramesUntil(sessionDriver.frame, () =>
        document.querySelector('[role="dialog"][aria-label="Shop"]') ? true : undefined,
      );
      // Settled before the screen unmounts, as a read the world started at its mount would otherwise land after it
      const saved = await sessionDriver.save();

      expect(mounted).toStrictEqual({ ok: true });
      expect(opened).toBe(true);
      expect(saved).toStrictEqual({ ok: true });
    },
    SESSION_TEST_TIMEOUT_MS,
  );

  test(
    "opens Paimon's Bargains from the menu over the world, once its goods have been read",
    async () => {
      expect.hasAssertions();

      const { sessionDriver } = createSession();
      const mounted = await sessionDriver.mount();
      const worldScreenStore = useWorldScreenStore(sessionDriver.pinia);
      const { screenKind } = storeToRefs(worldScreenStore);
      screenKind.value = ScreenKind.PaimonsBargains;
      const opened = await stepFramesUntil(sessionDriver.frame, () =>
        document.querySelector(".paimons-bargains") ? true : undefined,
      );
      // Settled before the screen unmounts, as a read the world started at its mount would otherwise land after it
      const saved = await sessionDriver.save();

      expect(mounted).toStrictEqual({ ok: true });
      expect(opened).toBe(true);
      expect(saved).toStrictEqual({ ok: true });
    },
    SESSION_TEST_TIMEOUT_MS,
  );

  test(
    "opens the Statue of The Seven's blessing over the world, its restorative power held",
    async () => {
      expect.hasAssertions();

      const { sessionDriver } = createSession();
      const mounted = await sessionDriver.mount();
      const worldScreenStore = useWorldScreenStore(sessionDriver.pinia);
      const { screenKind } = storeToRefs(worldScreenStore);
      screenKind.value = ScreenKind.Blessing;
      const opened = await stepFramesUntil(sessionDriver.frame, () =>
        document.querySelector('[role="dialog"]') ? true : undefined,
      );
      // Settled before the screen unmounts, as a read the world started at its mount would otherwise land after it
      const saved = await sessionDriver.save();

      expect(mounted).toStrictEqual({ ok: true });
      expect(opened).toBe(true);
      expect(saved).toStrictEqual({ ok: true });
    },
    SESSION_TEST_TIMEOUT_MS,
  );

  test(
    "opens the worship of a statue over the world, once its region's levels have been read",
    async () => {
      expect.hasAssertions();

      const { sessionDriver } = createSession();
      const mounted = await sessionDriver.mount();
      // Mondstadt's statue, opened the way the world opens it: its levels are read, then the worship screen shows
      const worldStatuesStore = useWorldStatuesStore(sessionDriver.pinia);
      const { openWorship } = worldStatuesStore;
      openWorship("mondstadt-seven-statue-4");
      const opened = await stepFramesUntil(sessionDriver.frame, () =>
        document.querySelector('[role="dialog"]') ? true : undefined,
      );
      // Settled before the screen unmounts, as a read the world started at its mount would otherwise land after it
      const saved = await sessionDriver.save();

      expect(mounted).toStrictEqual({ ok: true });
      expect(opened).toBe(true);
      expect(saved).toStrictEqual({ ok: true });
    },
    SESSION_TEST_TIMEOUT_MS,
  );

  test(
    "a failed expedition read closes the board and reopening retries only the missing table",
    async () => {
      expect.hasAssertions();

      const { sessionDriver } = createSession();
      await sessionDriver.mount();
      const worldScreenStore = useWorldScreenStore(sessionDriver.pinia);
      const { screenKind } = storeToRefs(worldScreenStore);
      const places = vi.spyOn(ScreenRecordLoaderMap, ScreenRecordKey.ExpeditionPlaces);
      const passives = vi
        .spyOn(ScreenRecordLoaderMap, ScreenRecordKey.ExpeditionPassives)
        .mockRejectedValueOnce(new Error(" "));
      const logged = vi.spyOn(console, "error").mockImplementation(() => {});
      onTestFinished(() => {
        logged.mockRestore();
        passives.mockRestore();
        places.mockRestore();
      });
      screenKind.value = ScreenKind.Expedition;
      await stepFramesUntil(sessionDriver.frame, () => (screenKind.value === ScreenKind.World ? true : undefined));

      expect(screenKind.value).toBe(ScreenKind.World);
      expect(logged).toHaveBeenCalledTimes(1);

      screenKind.value = ScreenKind.Expedition;
      const dialog = page.getByRole("dialog", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.ExpeditionTitle] });
      await stepFramesUntil(sessionDriver.frame, () => dialog.query() ?? undefined);

      await expect.element(dialog).toBeVisible();
      expect(passives).toHaveBeenCalledTimes(2);
      expect(places).toHaveBeenCalledTimes(1);
    },
    SESSION_TEST_TIMEOUT_MS,
  );

  test(
    "the Back button leaves the expedition board while its records load and reopening shows the board",
    async () => {
      expect.hasAssertions();

      const { sessionDriver } = createSession();
      await sessionDriver.mount();
      const worldScreenStore = useWorldScreenStore(sessionDriver.pinia);
      const { screenKind } = storeToRefs(worldScreenStore);
      screenKind.value = ScreenKind.Expedition;
      await nextTick();
      await clickButton(".menu-placeholder button.back");

      expect(screenKind.value).toBe(ScreenKind.World);

      screenKind.value = ScreenKind.Expedition;
      const dialog = page.getByRole("dialog", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.ExpeditionTitle] });
      await stepFramesUntil(sessionDriver.frame, () => dialog.query() ?? undefined);

      await expect.element(dialog).toBeVisible();
    },
    SESSION_TEST_TIMEOUT_MS,
  );

  test(
    "each HUD shortcut and the menu's quests, achievements and mail open a named dialog with a way back",
    async () => {
      expect.hasAssertions();

      const { sessionDriver } = createSession();
      const mounted = await sessionDriver.mount();
      const worldScreenStore = useWorldScreenStore(sessionDriver.pinia);

      expect(mounted).toStrictEqual({ ok: true });

      const openAndClose = async (kind: TitledScreenKind) => {
        const label = ENGLISH_GAME_TEXT[ScreenKindGameTextKeyMap[kind]];
        await page.getByRole("button", { exact: true, name: label }).click();
        await sessionDriver.frame();

        expect(worldScreenStore.screenKind).toBe(kind);

        await stepFramesUntil(sessionDriver.frame, () =>
          document.querySelector(".menu-placeholder") ? undefined : true,
        );
        const dialog = page.getByRole("dialog", { exact: true, name: label });
        await dialog.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.Back] }).click();
        await nextTick();

        expect(worldScreenStore.screenKind).toBe(ScreenKind.World);
      };
      await openAndClose(ScreenKind.Inventory);
      await openAndClose(ScreenKind.Character);
      await openAndClose(ScreenKind.Wish);
      await openAndClose(ScreenKind.AdventurerHandbook);
      await clickButton(".paimon-button");
      await openAndClose(ScreenKind.Quests);
      await clickButton(".paimon-button");
      await openAndClose(ScreenKind.Achievements);
      await clickButton(".paimon-button");
      await openAndClose(ScreenKind.Mail);
      const saved = await sessionDriver.save();

      expect(saved).toStrictEqual({ ok: true });
    },
    SESSION_TEST_TIMEOUT_MS,
  );

  test(
    "opens a bag weapon's page from the bag's Details, and closes it back to the bag",
    async () => {
      expect.hasAssertions();

      const { sessionDriver } = createSession();
      const mounted = await sessionDriver.mount(WEAPON_SAVE);
      const worldScreenStore = useWorldScreenStore(sessionDriver.pinia);
      const { screenKind } = storeToRefs(worldScreenStore);
      await clickButton(".paimon-button");
      await page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.Inventory] }).click();
      // The saved weapon can be inspected on the first render, while the bag's action tables are still in flight.
      await nextTick();
      await clickButton("button.details");
      await clickButton(".menu-placeholder button.back");

      expect(screenKind.value).toBe(ScreenKind.Inventory);

      await clickButton("button.details");
      const opened = await stepFramesUntil(sessionDriver.frame, () =>
        document.querySelector(".weapon-screen canvas") ? true : undefined,
      );

      expect(opened).toBe(true);
      expect(screenKind.value).toBe(ScreenKind.Weapon);

      await clickButton(".weapon-screen button.close");

      expect(screenKind.value).toBe(ScreenKind.Inventory);

      await clickButton(".inventory-screen button.back");

      expect(screenKind.value).toBe(ScreenKind.World);

      const saved = await sessionDriver.save();

      expect(mounted).toStrictEqual({ ok: true });
      expect(saved).toStrictEqual({ ok: true });
    },
    SESSION_TEST_TIMEOUT_MS,
  );

  test.each([
    { kind: ScreenKind.Crafting, title: GameTextKey.CraftingTitle },
    { kind: ScreenKind.Forge, title: GameTextKey.ForgeTitle },
    { kind: ScreenKind.Cooking, title: GameTextKey.CookingTitle },
    { kind: ScreenKind.Processing, title: GameTextKey.ProcessingStart },
  ])(
    "opens $kind through its world prompt",
    async ({ kind, title }) => {
      expect.hasAssertions();

      const { devRegistry, sessionDriver } = createSession();
      const mounted = await sessionDriver.mount();

      expect(mounted).toStrictEqual({ ok: true });

      const worldTablesStore = useWorldTablesStore(sessionDriver.pinia);
      const worldForgeStore = useWorldForgeStore(sessionDriver.pinia);
      const worldCookingStore = useWorldCookingStore(sessionDriver.pinia);
      const worldScreenStore = useWorldScreenStore(sessionDriver.pinia);
      const place = await stepFramesUntil(sessionDriver.frame, () => {
        if (kind === ScreenKind.Crafting) return worldTablesStore.craftingBenchPlace;
        if (kind === ScreenKind.Forge) return worldForgeStore.blacksmithPlace;
        return worldCookingStore.cookingStovePlace;
      });
      assert.exists(place);

      const { x, z: depth } = place.position;
      const teleported = devRegistry.run(`teleport ${x} 0 ${depth}`);
      const name = ENGLISH_GAME_TEXT[title];
      const prompt = page.getByRole("button", { exact: true, name });
      await stepFramesUntil(sessionDriver.frame, () =>
        !checkIsLoadingScreenHeld() && prompt.query() ? true : undefined,
      );

      expect(teleported.ok).toBe(true);

      await prompt.click();
      const dialog = page.getByRole("dialog", { exact: true, name });
      await stepFramesUntil(sessionDriver.frame, () => dialog.query() ?? undefined);

      expect(worldScreenStore.screenKind).toBe(kind);
      await expect.element(dialog).toBeVisible();
      await expect(sessionDriver.save()).resolves.toStrictEqual({ ok: true });
    },
    SESSION_TEST_TIMEOUT_MS,
  );
});
