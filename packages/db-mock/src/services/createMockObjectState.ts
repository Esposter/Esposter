import type { MockObjectSocket } from "#src/models/MockObjectSocket";
import type { MockObjectState } from "#src/models/MockObjectState";

import { IN_MEMORY_DATABASE_PATH } from "#src/services/constants";
import { createCursor } from "#src/services/createCursor";
import { getResult } from "@esposter/shared";
import { DatabaseSync } from "node:sqlite";

// The SQLite is a real in-memory database, behind the SqlStorage shape the runtime gives an object. The socket registry
// Answers getWebSockets and getTags as the runtime does. So a second object over the same state reads back the first's
// Writes. A closed socket leaves the registry, so a close handler sees only the sockets still open. The alarm and the
// Key-value storage are held as the runtime holds them, and deleteAll starts both again empty
export const createMockObjectState = (name: string): MockObjectState => {
  let database = new DatabaseSync(IN_MEMORY_DATABASE_PATH);
  const keyValues = new Map<string, unknown>();
  const socketTags = new Map<MockObjectSocket, string[]>();
  let pendingWork: Promise<unknown>[] = [];
  let alarm: null | number = null;
  const ctx: MockObjectState["ctx"] = {
    acceptWebSocket: (socket, tags) => {
      socketTags.set(socket, tags);
      socket.onClose(() => {
        socketTags.delete(socket);
      });
    },
    blockConcurrencyWhile: (closure) => closure(),
    getTags: (socket) => socketTags.get(socket) ?? [],
    getWebSockets: (tag) =>
      [...socketTags].filter(([, tags]) => tag === undefined || tags.includes(tag)).map(([socket]) => socket),
    id: { name },
    storage: {
      delete: (key) => Promise.resolve(keyValues.delete(key)),
      deleteAlarm: () => {
        alarm = null;
        return Promise.resolve();
      },
      deleteAll: () => {
        database = new DatabaseSync(IN_MEMORY_DATABASE_PATH);
        keyValues.clear();
        alarm = null;
        return Promise.resolve();
      },
      get: (key) => Promise.resolve(keyValues.get(key)),
      getAlarm: () => Promise.resolve(alarm),
      list: ({ prefix }) => Promise.resolve(new Map([...keyValues].filter(([key]) => key.startsWith(prefix)))),
      put: (key, value) => {
        keyValues.set(key, value);
        return Promise.resolve();
      },
      setAlarm: (time) => {
        alarm = time;
        return Promise.resolve();
      },
      sql: {
        exec: (query, ...bindings) => {
          const rows = database.prepare(query).all(...bindings);
          return { ...createCursor(rows), raw: () => createCursor(rows.map((row) => Object.values(row))) };
        },
      },
      // As the runtime does, a closure that throws rolls its writes back and rethrows, and one that returns commits
      // Them
      transactionSync: (closure) => {
        database.exec("BEGIN");
        return getResult(closure).match(
          (result) => {
            database.exec("COMMIT");
            return result;
          },
          (error) => {
            database.exec("ROLLBACK");
            throw error;
          },
        );
      },
    },
    waitUntil: (promise) => {
      pendingWork.push(promise);
    },
  };
  return {
    ctx,
    get database() {
      return database;
    },
    settleWaitUntil: () => {
      const settling = pendingWork;
      pendingWork = pendingWork.toSpliced(0);
      return Promise.all(settling);
    },
  };
};
