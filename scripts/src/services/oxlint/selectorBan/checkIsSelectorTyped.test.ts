import { checkIsSelectorTyped } from "#src/services/oxlint/selectorBan/checkIsSelectorTyped";
import { SELECTOR_BAN_LISTS } from "#src/services/oxlint/selectorBan/selectorBanLists";
import { describe, expect, test } from "vitest";

describe(checkIsSelectorTyped, () => {
  const UNTYPED_SELECTORS = [
    "[callee.name='ref']",
    "*",
    ":not(Program)",
    "CallExpression > Identifier, ExpressionStatement > [name='a']",
    ":matches(CallExpression, [type='Literal'])",
    "[name='a'][type='Identifier']",
  ];
  const TYPED_SELECTORS = [
    "CallExpression[callee.name='ref']",
    "Program > VariableDeclaration > CallExpression",
    ":matches(CallExpression, NewExpression)[callee.name='Foo']",
    ":function:matches([params.0.name='a'], [params.1.name='a'])",
    "[type='Program'] CallExpression",
    "CallExpression, NewExpression",
  ];

  test("a selector with no subject type", () => {
    expect.hasAssertions();

    expect(UNTYPED_SELECTORS.filter((selector) => checkIsSelectorTyped(selector))).toStrictEqual([]);
  });

  test("a selector anchored on a node type", () => {
    expect.hasAssertions();

    expect(TYPED_SELECTORS.filter((selector) => !checkIsSelectorTyped(selector))).toStrictEqual([]);
  });

  test("every selector in the selector-ban lists names the node type of its subject", () => {
    expect.hasAssertions();

    expect(
      SELECTOR_BAN_LISTS.flatMap(({ bans }) => bans)
        .map(({ selector }) => selector)
        .filter((selector) => !checkIsSelectorTyped(selector)),
    ).toStrictEqual([]);
  });
});
