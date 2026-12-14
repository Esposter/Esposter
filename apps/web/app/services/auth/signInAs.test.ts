import { useSession } from "#src/services/auth/useSession.test";
import { describe } from "vitest";

export interface MockSessionValue {
  data?: { user: { id: string } } | undefined;
}

export const signInAs = (userId: string) => {
  useSession.mockReturnValue(ref<MockSessionValue>({ data: { user: { id: userId } } }));
};

describe.todo("signInAs");
