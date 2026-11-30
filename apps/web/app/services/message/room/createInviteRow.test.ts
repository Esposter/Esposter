import type { InviteInMessage } from "@esposter/db-schema";

import { SECRET_TOKEN_LENGTH } from "@esposter/shared";
import { describe } from "vitest";

// The invite row an invite test stores, reads and lapses, minted in the room by the member it names
export const createInviteRow = ({
  roomId,
  userId,
  ...overrides
}: Partial<InviteInMessage> & Pick<InviteInMessage, "roomId" | "userId">): InviteInMessage => ({
  createdAt: new Date(0),
  deletedAt: null,
  expiresAt: null,
  id: "a".repeat(SECRET_TOKEN_LENGTH),
  maxUses: 0,
  roomId,
  updatedAt: new Date(0),
  userId,
  uses: 0,
  version: 0,
  ...overrides,
});

describe.todo("createInviteRow");
