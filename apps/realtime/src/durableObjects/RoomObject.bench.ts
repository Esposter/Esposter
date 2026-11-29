/* oxlint-disable selector-ban/no-restricted-syntax -- the bindings and the object's state are stand-ins, cast to the
   types their reader takes, since the runtime's own types exist only inside the Worker */
import type { ObjectInvoker } from "@esposter/db";
import type { RoomActor, UserStatusInMessage } from "@esposter/db-schema";

import { RoomObject } from "#src/durableObjects/RoomObject";
import { createSocket } from "#src/services/durableObject/createMockSocket.test";
import { getObjectStub } from "@esposter/db";
import { createMockDb, createMockObjectState } from "@esposter/db-mock";
import { getDeviceSocketTag, getUserSocketTag, topicSchema } from "@esposter/db-schema";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { v7 } from "uuid";
import { afterAll, afterEach, beforeAll, beforeEach, describe, test, vi } from "vitest";

const createStatus = (userId: string): UserStatusInMessage => ({
  createdAt: new Date(0),
  deletedAt: null,
  expiresAt: null,
  isConnected: true,
  message: "",
  status: null,
  updatedAt: new Date(0),
  userId,
  version: 0,
});

describe(RoomObject, () => {
  // The room a member leaves: fifty members online, each holding one socket, and the leaver holding two, a desktop and
  // A phone, with two scheduled messages the removal tombstones. The object is built again for every sample, since a
  // Removal drops the leaver's sockets and rows, so each sample removes a member who is still there
  const ONLINE_MEMBER_COUNT = 50;
  const LEAVER_DEVICE_COUNT = 2;
  const LEAVER_SCHEDULED_MESSAGE_COUNT = 2;
  // Ahead of the clock's epoch, so none of the leaver's scheduled messages is due while the bench runs
  const SCHEDULED_DELAY_MS = Temporal.Duration.from({ hours: 1 }).total("milliseconds");
  // The person's object and the topic object, as the room reaches them from inside its own call. Each answers at once,
  // So the number excludes the work those objects do and the object-to-object calls production awaits for them
  const userNamespace = {
    get: (): ObjectInvoker => ({ invoke: () => Promise.resolve({ readSet: [], result: undefined, writeSet: [] }) }),
    idFromName: (name: string) => name,
  };
  const topicNamespace = {
    get: () => ({ publish: () => Promise.resolve() }),
    idFromName: (name: string) => topicSchema.parse(name),
  };

  let mockDatabase: Awaited<ReturnType<typeof createMockDb>>;

  // The object's constructor takes the core D1 binding, which a removal never reads, so the database only has to exist
  beforeAll(async () => {
    mockDatabase = await createMockDb();
  });

  // The clock is pinned, as the object's own reads of it are in its suites, and the scheduled messages' run times are
  // Computed from the epoch
  beforeEach(() => {
    vi.useFakeTimers({ now: 0, toFake: ["Date"] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  afterAll(async () => {
    await mockDatabase.dispose();
  });

  test("a member with two devices leaves a room of fifty online", async ({ bench }) => {
    const roomId = v7();
    const leaverUserId = v7();
    const leaverDeviceId = v7();
    const leaverDeviceIds = [leaverDeviceId, ...Array.from({ length: LEAVER_DEVICE_COUNT - 1 }, () => v7())];
    const memberUserIds = Array.from({ length: ONLINE_MEMBER_COUNT - 1 }, () => v7());
    const memberDeviceIds = memberUserIds.map(() => v7());
    const leaverActor: RoomActor = { deviceId: leaverDeviceId, userId: leaverUserId };
    // The bindings the object reads, each a stand-in typed by what the object reads from it
    const environment = {
      CORE: mockDatabase.coreDatabase,
      TOPIC: topicNamespace,
      USER: userNamespace,
    } as unknown as Cloudflare.Env;

    // The room as the binding hands it out: the stub a name resolves to answers `invoke`, the one entry the object's
    // RPC methods are called through, and the wrapper gives each method its name. Only `invoke` is real here
    let room: RoomObject;
    const roomNamespace = {
      get: () =>
        new Proxy({} as Pick<RoomObject, "removeMember">, {
          get: (_target, member) =>
            member === "invoke"
              ? (method: string, args: unknown[]) => room.invoke(method as "removeMember", args as [string])
              : undefined,
        }),
      idFromName: (name: string) => name,
    };

    const seedRoom = async () => {
      const state = createMockObjectState(roomId);
      room = new RoomObject(state.ctx as unknown as DurableObjectState, environment);
      for (const [index, userId] of memberUserIds.entries()) {
        state.ctx.acceptWebSocket(createSocket(), [
          getUserSocketTag(userId),
          getDeviceSocketTag(memberDeviceIds[index]),
        ]);
        room.attachMember(userId, createStatus(userId));
      }
      for (const deviceId of leaverDeviceIds)
        state.ctx.acceptWebSocket(createSocket(), [getUserSocketTag(leaverUserId), getDeviceSocketTag(deviceId)]);
      room.attachMember(leaverUserId, createStatus(leaverUserId));
      for (let index = 0; index < LEAVER_SCHEDULED_MESSAGE_COUNT; index++)
        // oxlint-disable-next-line no-await-in-loop -- Each step reads the last: each insert re-arms the alarm
        await room.createScheduledMessage({ id: v7(), message: "", runAt: new Date(SCHEDULED_DELAY_MS) }, leaverActor);
    };

    // One candidate has no rival to compare with, so it runs on its own, as `bench.compare` needs two. A sample is a
    // Few milliseconds and its setup is not timed, so a hundred samples cost seconds and tighten the margin
    await bench("removeMember", { beforeEach: seedRoom }, async () => {
      await getObjectStub(roomNamespace, roomId).removeMember(leaverUserId);
    }).run({ ...BENCHMARK_RUN_OPTIONS, iterations: 100 });
  });
});
