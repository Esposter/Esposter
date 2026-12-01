import { ScreenKind } from "#src/models/screen/ScreenKind";
import { ScreenKindOpener } from "#src/models/screen/ScreenKindOpener";
import { PAIMON_MENU_CONTENTS, PAIMON_MENU_SIDE_BAR } from "#src/services/menu/constants";
import { findScreenKindOpenerIssues } from "#src/services/screen/findScreenKindOpenerIssues";
import { InputActionScreenKindMap } from "#src/services/screen/InputActionScreenKindMap";
import { ScreenKindOpenerMap } from "#src/services/screen/ScreenKindOpenerMap";
import { ShortcutWheelDirectionCountScreenKindsMap } from "#src/services/shortcutWheel/ShortcutWheelDirectionCountScreenKindsMap";
import { describe, expect, test } from "vitest";

describe(findScreenKindOpenerIssues, () => {
  // The menu lists its contents and its side bar, and the shortcuts are the input actions' map and the wheel's entries
  const menuScreenKinds = new Set(
    [...PAIMON_MENU_CONTENTS, ...PAIMON_MENU_SIDE_BAR].map(({ screenKind }) => screenKind),
  );
  const inputActionScreenKinds = new Set(
    Object.values(InputActionScreenKindMap).filter((screenKind) => screenKind !== undefined),
  );
  const wheelScreenKinds = new Set(Object.values(ShortcutWheelDirectionCountScreenKindsMap).flat());

  test("a screen kind no table or map opens is unopened", () => {
    expect.hasAssertions();

    const chatlessInputActionScreenKinds = new Set(
      [...inputActionScreenKinds].filter((screenKind) => screenKind !== ScreenKind.Chat),
    );

    expect(
      findScreenKindOpenerIssues(ScreenKindOpenerMap, {
        inputActionScreenKinds: chatlessInputActionScreenKinds,
        menuScreenKinds,
        wheelScreenKinds,
      }),
    ).toStrictEqual({ doubleClaimed: [], unopened: [ScreenKind.Chat] });
  });

  test("a screen kind the map and a table both open is claimed twice", () => {
    expect.hasAssertions();

    const claimedScreenKindOpenerMap = { ...ScreenKindOpenerMap, [ScreenKind.Chat]: ScreenKindOpener.Interaction };

    expect(
      findScreenKindOpenerIssues(claimedScreenKindOpenerMap, {
        inputActionScreenKinds,
        menuScreenKinds,
        wheelScreenKinds,
      }),
    ).toStrictEqual({ doubleClaimed: [ScreenKind.Chat], unopened: [] });
  });

  test("the real tables name no unopened or double-claimed screen kind", () => {
    expect.hasAssertions();

    expect(
      findScreenKindOpenerIssues(ScreenKindOpenerMap, { inputActionScreenKinds, menuScreenKinds, wheelScreenKinds }),
    ).toStrictEqual({ doubleClaimed: [], unopened: [] });
  });
});
