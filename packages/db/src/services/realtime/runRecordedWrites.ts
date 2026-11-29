import type { ObjectNamespace } from "#src/models/realtime/ObjectNamespace";
import type { ColumnTopic, TopicObjectRpc } from "@esposter/db-schema";
import type { AsyncLocalStorage } from "node:async_hooks";

import { publishTopicsBestEffort } from "#src/services/realtime/publishTopicsBestEffort";
import { withFinalizerAsync } from "@esposter/shared";

// The one way a unit of work publishes the writes it records. `run` runs inside `scope`, the recording its handles
// Write into, and once it settles (succeeded or not), the topics `readTopics` names are published best-effort.
// A write that landed before a failure still changed rows, so its topics go out either way
export const runRecordedWrites = <TScope, TId, TResult>(
  storage: AsyncLocalStorage<TScope>,
  scope: TScope,
  run: () => TResult,
  publish: {
    failure: string;
    readTopics: () => ColumnTopic[] | Promise<ColumnTopic[]>;
    topicNamespace: ObjectNamespace<Pick<TopicObjectRpc, "publish">, TId>;
  },
): Promise<Awaited<TResult>> =>
  withFinalizerAsync<Awaited<TResult>>(
    async (): Promise<Awaited<TResult>> => await storage.run(scope, run),
    () => publishTopicsBestEffort(publish.topicNamespace, publish.readTopics, publish.failure),
  );
