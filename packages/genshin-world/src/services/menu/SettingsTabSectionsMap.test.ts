import { SettingsRowKind } from "#src/models/menu/SettingsRowKind";
import { SettingsTab } from "#src/models/menu/SettingsTab";
import { SettingsTabSectionsMap } from "#src/services/menu/SettingsTabSectionsMap";
import { ENGLISH_GAME_TEXT, GameLanguage, GameTextKey } from "genshin-text";
import { describe, expect, test } from "vitest";

describe("settingsTabSectionsMap", () => {
  test("a key cap the key bindings show is read from the game text", () => {
    expect.hasAssertions();

    const gameText = { ...ENGLISH_GAME_TEXT, [GameTextKey.KeyCodeMouse0]: " " };
    const normalAttackRow = SettingsTabSectionsMap[SettingsTab.KeyBindings]
      ?.flatMap((section) => section.rows)
      .find((row) => row.labelKey === GameTextKey.NormalAttack);

    expect(
      normalAttackRow?.kind === SettingsRowKind.Choice && normalAttackRow.getValue(gameText, GameLanguage.English),
    ).toBe(" ");
  });
});
