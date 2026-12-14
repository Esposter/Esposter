import { openRealtimeSocket } from "#src/services/realtime/openRealtimeSocket.test";
import { describe } from "vitest";

// The arguments of the latest open the code under test made: its frame handler and its options, or none before any open
export const getLastOpenRealtimeSocketCall = () => openRealtimeSocket.mock.lastCall ?? [];

describe.todo("getLastOpenRealtimeSocketCall");
