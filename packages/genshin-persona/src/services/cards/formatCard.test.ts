import type { Card } from "#src/models/Card";

import { formatCard } from "#src/services/cards/formatCard";
import { CONTEXT_HEADLINE_PREFIX } from "#src/services/constants";
import { describe, expect, test } from "vitest";

describe(formatCard, () => {
  const greeting = "a";
  const headline = "b";

  // This block is the model's, and it is one block in one language: English habits, an English sign-off and the
  // Card's own greeting between them. The interface language's line is the welcome's alone, off the same card's
  // Resolved field, so a language that has written one never lands a second script in the middle of this
  test("greets in the card's own line rather than the welcome's resolved one", () => {
    expect.hasAssertions();

    const card: Card = {
      description: "",
      greeting: "",
      headline,
      note: "",
      personaCard: { greeting, habits: ["c"], signOff: "signOff", verbs: [] },
    };

    expect(formatCard(card)).toBe(
      `${CONTEXT_HEADLINE_PREFIX}${headline}\n- c\n- Greets: ${greeting}\n- Signs off: signOff`,
    );
  });
});
