import type { authClient as baseAuthClient } from "#src/services/auth/authClient";

import { apiKeyDelete } from "#src/services/auth/apiKeyDelete.test";
import { apiKeyList } from "#src/services/auth/apiKeyList.test";
import { listAccounts } from "#src/services/auth/listAccounts.test";
import { signOut } from "#src/services/auth/signOut.test";
import { unlinkAccount } from "#src/services/auth/unlinkAccount.test";
import { updateUser } from "#src/services/auth/updateUser.test";
import { useSession } from "#src/services/auth/useSession.test";
import { describe } from "vitest";

// `authClient` is a better-auth dynamic-path Proxy, so its methods are not configurable own properties and cannot be
// Spied on — the module seam is the only one. The methods a suite drives are typed loosely on purpose:
// `useSession` answers two call forms with two shapes (the nuxt `{ data }` pair for a fetcher, the ref otherwise),
// And what a suite hands back is read by the code under test rather than checked against better-auth's own types.
// The cast is what standing in for the Proxy's full surface costs, and this is the one place it is paid
export const authClient = {
  apiKey: { delete: apiKeyDelete, list: apiKeyList },
  listAccounts,
  signOut,
  unlinkAccount,
  updateUser,
  useSession,
} as unknown as typeof baseAuthClient;

describe.todo("authClient");
