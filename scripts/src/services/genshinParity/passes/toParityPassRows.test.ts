import type { ParityPassResult } from "#src/models/genshinParity/passes/ParityPassResult";

import { ParityPass } from "#src/models/genshinParity/passes/ParityPass";
import { toParityPassRows } from "#src/services/genshinParity/passes/toParityPassRows";
import { describe, expect, test } from "vitest";

describe(toParityPassRows, () => {
  test("a reading with no value prints its reason and no unit beside it", () => {
    expect.hasAssertions();

    const result = {
      isHeld: false,
      measure: { notes: [], readings: [{ gate: 0.228, name: "a", reason: "no detail lobe resolved", unit: "m" }] },
      pass: ParityPass.Shape,
    } satisfies ParityPassResult;

    expect(toParityPassRows(result)).toStrictEqual(["| Shape | a | no detail lobe resolved | 0.2280 |  | no |"]);
  });

  test("a diagnostic prints its value with no gate and no held verdict, after the gated readings", () => {
    expect.hasAssertions();

    const result = {
      isHeld: true,
      measure: {
        diagnostics: [{ name: "c", unit: "m", value: 2.56 }],
        notes: [],
        readings: [{ gate: 1, name: "b", unit: "degrees", value: 0.5 }],
      },
      pass: ParityPass.Shape,
    } satisfies ParityPassResult;

    expect(toParityPassRows(result)).toStrictEqual([
      "| Shape | b | 0.5000 | 1 | degrees | yes |",
      "| Shape | c | 2.5600 | - | m | - |",
    ]);
  });
});
