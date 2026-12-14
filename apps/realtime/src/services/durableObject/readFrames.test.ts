import type { MockSocket } from "#src/services/durableObject/createSocket.test";

import { jsonDateParse } from "@esposter/shared";
import { describe } from "vitest";

// Each frame a socket was sent, read back as the object wrote it
export const readFrames = (socket: MockSocket) => socket.send.mock.calls.map(([frame]) => jsonDateParse(frame));

describe.todo("readFrames");
