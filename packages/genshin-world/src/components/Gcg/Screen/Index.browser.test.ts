import type { GcgCard } from "#src/models/gcg/GcgCard";
import type { GcgPlayChoice } from "#src/models/gcg/GcgPlayChoice";

import { props as screenFixtureProps } from "#src/components/Gcg/Screen/Index.fixture";
import GcgScreen from "#src/components/Gcg/Screen/Index.vue";
import { GcgActionResult } from "#src/models/gcg/GcgActionResult";
import { GcgCardKind } from "#src/models/gcg/GcgCardKind";
import { GcgCostKind } from "#src/models/gcg/GcgCostKind";
import { GcgDieFace } from "#src/models/gcg/GcgDieFace";
import { GcgPhase } from "#src/models/gcg/GcgPhase";
import { GCG_OPPONENT_SIDE_INDEX, GCG_PLAYER_SIDE_INDEX, GCG_TOSS_UP_CARD_ID } from "#src/services/gcg/constants";
import { ENGLISH_GAME_TEXT, GameTextKey } from "genshin-text";
import { describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-vue";
import { page } from "vitest/browser";

// The dice of the board's dice column by their index, clicked in the order the player picks them
const clickDie = (dieIndex: number) => {
  document.querySelectorAll<HTMLButtonElement>("button.die").item(dieIndex)?.click();
};

// The duel board's Toss-Up: its payment is picked first, then the dice it rerolls, numbered among the dice its payment
// Leaves
describe("gcgScreen", () => {
  const { duel } = screenFixtureProps;
  // Toss-Up's name and description are made-up text ids, named by the test's own text map beside the fixture's
  const TOSS_UP_NAME_TEXT_ID = 900_001;
  const TOSS_UP_DESCRIPTION_TEXT_ID = 900_002;
  // Toss-Up in the player's hand: an Event costing one Unaligned die, with no target to pick
  const tossUpCard: GcgCard = {
    costs: [{ count: 1, kind: GcgCostKind.Unaligned }],
    descriptionTextId: TOSS_UP_DESCRIPTION_TEXT_ID,
    effects: [],
    id: GCG_TOSS_UP_CARD_ID,
    isLocation: false,
    kind: GcgCardKind.Event,
    nameTextId: TOSS_UP_NAME_TEXT_ID,
  };

  const renderScreenWithTossUp = async (onPlayCard: (...args: unknown[]) => void) => {
    const [playerSide, opponentSide] = duel.sides;
    await render(GcgScreen, {
      props: {
        ...screenFixtureProps,
        duel: {
          ...duel,
          sides: [
            { ...playerSide, cards: [...playerSide.cards, tossUpCard], hand: [GCG_TOSS_UP_CARD_ID] },
            opponentSide,
          ],
        },
        onPlayCard,
        textMap: { ...screenFixtureProps.textMap, [TOSS_UP_NAME_TEXT_ID]: "Toss-Up" },
      },
    });
  };

  test("should play Toss-Up with the dice it rerolls numbered among the dice left after its payment", async () => {
    expect.hasAssertions();

    const onPlayCard = vi.fn<(...args: unknown[]) => void>();
    await renderScreenWithTossUp(onPlayCard);

    clickDie(0);
    await page.getByRole("button", { name: /Toss-Up/u }).click();
    clickDie(2);
    clickDie(4);
    await page.getByRole("button", { name: ENGLISH_GAME_TEXT[GameTextKey.GcgReroll] }).click();
    clickDie(5);
    await page.getByRole("button", { name: ENGLISH_GAME_TEXT[GameTextKey.GcgConfirm] }).click();

    const expectedChoice: GcgPlayChoice = { rerollDiceIndices: [[1, 3], [4]] };

    expect(onPlayCard).toHaveBeenCalledExactlyOnceWith(0, undefined, [0], expectedChoice);
  });

  test("should leave Toss-Up unplayed when its choice is cancelled", async () => {
    expect.hasAssertions();

    const onPlayCard = vi.fn<(...args: unknown[]) => void>();
    await renderScreenWithTossUp(onPlayCard);

    clickDie(0);
    await page.getByRole("button", { name: /Toss-Up/u }).click();
    await page.getByRole("button", { name: ENGLISH_GAME_TEXT[GameTextKey.Cancel] }).click();

    expect(onPlayCard).not.toHaveBeenCalled();
  });

  test.each([
    ["the player's win", GCG_PLAYER_SIDE_INDEX, true],
    ["the player's loss when the opponent won", GCG_OPPONENT_SIDE_INDEX, false],
  ])("should leave the ended duel with %s once its confirm is pressed", async (_description, winnerSideIndex, won) => {
    expect.hasAssertions();

    const onLeave = vi.fn<(won: boolean) => void>();
    await render(GcgScreen, {
      props: { ...screenFixtureProps, duel: { ...duel, phase: GcgPhase.Ended, winnerSideIndex }, onLeave },
    });
    await page.getByRole("button", { name: ENGLISH_GAME_TEXT[GameTextKey.GcgConfirm] }).click();

    expect(onLeave).toHaveBeenCalledExactlyOnceWith(won);
  });

  // The game's notice for the reason, worded by its text id, stands over the board until the player's next action
  test("a refused action's reason is shown on the board", async () => {
    expect.hasAssertions();

    await render(GcgScreen, { props: { ...screenFixtureProps, refusal: GcgActionResult.Unpayable } });

    await expect.element(page.getByText(ENGLISH_GAME_TEXT[GameTextKey.GcgActionRefusedDice])).toBeInTheDocument();
  });

  // A die is read by its face's name, an Omni die by Omni's, and a skill coin by the card game's word for its kind
  test("a die and a skill coin are named to a screen reader", async () => {
    expect.hasAssertions();

    const [playerSide, opponentSide] = duel.sides;
    await render(GcgScreen, {
      props: {
        ...screenFixtureProps,
        duel: { ...duel, sides: [{ ...playerSide, dice: [GcgDieFace.Omni] }, opponentSide] },
      },
    });

    await expect
      .element(page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.ElementNameOmni] }))
      .toBeInTheDocument();
    await expect
      .element(page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.GcgSkillTagNormalAttack] }))
      .toBeInTheDocument();
  });
});
