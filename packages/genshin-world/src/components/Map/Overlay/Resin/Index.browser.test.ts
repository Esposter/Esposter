import type { Wallet } from "#src/models/inventory/Wallet";

import MapOverlayResin from "#src/components/Map/Overlay/Resin/Index.vue";
import { Currency } from "#src/models/inventory/Currency";
import { EMPTY_WALLET } from "#src/services/inventory/constants";
import { resinParam } from "#src/services/originalResin/constants.test";
import { takeOne } from "@esposter/shared";
import { ENGLISH_GAME_TEXT, fillGameTextValues, GameTextKey } from "genshin-text";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { nextTick } from "vue";

describe("mapOverlayResin", () => {
  const now = Temporal.Instant.fromEpochMilliseconds(0);
  // The first refill of the day, which costs the first price in Primogems
  const wallet = { ...EMPTY_WALLET, [Currency.OriginalResin]: 100, [Currency.Primogem]: 50 };

  test("the plus opens the refill's dialog, and its confirm takes the refilled wallet", async () => {
    expect.hasAssertions();

    const wallets: Wallet[] = [];
    await render(MapOverlayResin, {
      attrs: {
        "onUpdate:wallet": (nextWallet: Wallet) => {
          wallets.push(nextWallet);
        },
      },
      props: { gameText: ENGLISH_GAME_TEXT, now, resinParam, wallet },
    });
    document.querySelector<HTMLButtonElement>(".plus")?.click();
    await nextTick();
    const costText = document.querySelector(".confirm-text")?.textContent;
    document.querySelector<HTMLButtonElement>(".confirm-button")?.click();

    expect(costText).toBe(
      fillGameTextValues(
        ENGLISH_GAME_TEXT[GameTextKey.ReplenishOriginalResinCost],
        takeOne(resinParam.primogemResinRefillPrices, 0),
        resinParam.primogemResinRestore,
      ),
    );
    expect(wallets).toStrictEqual([
      {
        ...wallet,
        [Currency.OriginalResin]: 160,
        [Currency.Primogem]: 0,
        primogemResinRefillCount: 1,
        primogemResinRefillDay: now.toZonedDateTimeISO("UTC").toPlainDate(),
      },
    ]);
  });

  test("a refill the game refuses closes the dialog, which stays closed once one is offered again", async () => {
    expect.hasAssertions();

    const { rerender } = await render(MapOverlayResin, {
      props: { gameText: ENGLISH_GAME_TEXT, now, resinParam, wallet },
    });
    document.querySelector<HTMLButtonElement>(".plus")?.click();
    await nextTick();
    await rerender({ wallet: { ...wallet, [Currency.Primogem]: 0 } });
    await rerender({ wallet });

    expect(document.querySelector(".confirm-text")).toBeNull();
  });

  test("a refill the game refuses leaves the plus disabled", async () => {
    expect.hasAssertions();

    await render(MapOverlayResin, {
      props: { gameText: ENGLISH_GAME_TEXT, now, resinParam, wallet: { ...wallet, [Currency.Primogem]: 0 } },
    });

    expect(document.querySelector<HTMLButtonElement>(".plus")?.disabled).toBe(true);
  });
});
