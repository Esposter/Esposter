import { useSession } from "#src/services/auth/authClient.test";
import { v7 } from "uuid";
import { describe } from "vitest";

export const mockReaderSession = () => {
  const session = { user: { id: v7() } };
  useSession.mockImplementation((fetcher) => (fetcher ? { data: ref(session) } : ref({ data: session })));
  return session;
};

describe.todo("mockReaderSession");
