import type { RawCallerFactory } from "#server/models/trpc/RawCallerFactory";
import type { Context } from "#server/trpc/context";
import type { ColumnTopic } from "@esposter/db-schema";
import type { AnyRouter } from "@trpc/server";

import { liveTopicWakeCheck } from "#server/trpc/liveTopicWakeCheck.test";
import { wakeCheck } from "#server/trpc/wakeCheck.test";
import { readTopicsHeader } from "#shared/services/realtime/readTopicsHeader";
import { transformer } from "#shared/services/trpc/transformer";
import { getWokenTopics, MockPublishedTopics } from "@esposter/db-mock";
import { getResultAsync } from "@esposter/shared";
import { describe } from "vitest";

// Register once during collection, even when the suite builds several callers
liveTopicWakeCheck();

// What one call answered: its value or the error it threw, the topics header its response carried, and the publishes it
// Made
interface Outcome {
  error?: unknown;
  headers: Headers;
  ok: boolean;
  published: ColumnTopic[];
  value?: unknown;
}

// A topic with the columns it is watched or published on, for a failure to name what woke and what did not
const formatColumnTopic = ({ columns, topic }: ColumnTopic) => (columns ? `${topic}[${columns.join(",")}]` : topic);

// The topics a response's header named for one procedure path
const getTopicsOf = (headers: Headers, path: string): ColumnTopic[] =>
  readTopicsHeader(headers, path).flatMap(({ topics }) => topics);

// The answer a call gave as its text, an error as the error's name and message. An answer is compared as the app's
// Transformer carries it over the wire, so a BigInt (a role's permission bits) and a class instance compare as the
// Client would see them, not as JSON drops them
const getAnswer = ({ error, ok, value }: Outcome) =>
  ok ? transformer.stringify(value) : `error: ${error instanceof Error ? error.message : String(error)}`;

// Calls one procedure through a caller built on a context of its own, so the response's topics header is its own
const callProcedure = async (
  createCaller: RawCallerFactory,
  router: AnyRouter,
  context: Context,
  path: string,
  args: unknown,
): Promise<Outcome> => {
  const headers = new Headers();
  const before = MockPublishedTopics.length;
  return getResultAsync(async () => {
    const caller = createCaller(router)({ ...context, responseHeaders: headers });
    const procedure = path
      .split(".")
      .reduce<unknown>((node, key) => (node as Record<string, unknown>)[key], caller) as (
      input: unknown,
    ) => Promise<unknown>;
    return procedure(args);
  }).match(
    (value): Outcome => ({ headers, ok: true, published: MockPublishedTopics.slice(before), value }),
    (error): Outcome => ({ error, headers, ok: false, published: MockPublishedTopics.slice(before) }),
  );
};

// Every method of the database that can write, raw statements included: a read that reaches one is refused before it
// Runs, as the others are
const WRITE_METHODS = new Set<PropertyKey>([
  "all",
  "batch",
  "delete",
  "get",
  "insert",
  "run",
  "transaction",
  "update",
  "values",
]);
// A database a rerun reads through: a write is refused before it is built, so asking a read again cannot change what
// The next read answers. A procedure that writes after its answer (a view count, say) is refused the same way, through
// Its own call
const readOnlyDatabase = <T extends object>(database: T): T =>
  new Proxy(database, {
    get: (target, property) => {
      if (WRITE_METHODS.has(property))
        return () => {
          wakeCheck.refusedWrites++;
          throw new Error(`a rerun of a read refuses to ${String(property)}`);
        };
      return Reflect.get(target, property, target);
    },
  });

// Asks every read the test answered again, after a write published `published`. A read whose answer changed must be
// Woken by a topic the write published, by the topics the read watched before the write. A read that tried to write is
// No read, so it is dropped rather than compared. The reads are asked one after another: a rerun's refused writes are
// Counted in one shared counter, and its publishes are sliced from one shared record, so two reruns in flight would
// Count each other's
const rerunReads = async (published: ColumnTopic[], writePath: string, writeArgs: unknown) =>
  [...wakeCheck.reads].reduce<Promise<void>>(async (previous, [key, read]) => {
    await previous;
    const watched = read.topics;
    const refusedBefore = wakeCheck.refusedWrites;
    const outcome = await callProcedure(
      read.createCaller,
      read.router,
      { ...read.context, db: readOnlyDatabase(read.context.db) },
      read.path,
      read.args,
    );
    wakeCheck.counts.reruns++;
    if (wakeCheck.refusedWrites !== refusedBefore) {
      wakeCheck.reads.delete(key);
      return;
    }
    const answer = getAnswer(outcome);
    if (answer !== read.answer) {
      wakeCheck.counts.changed++;
      if (getWokenTopics(watched, published).length === 0)
        wakeCheck.failures.push(
          `${read.path}(${JSON.stringify(read.args)}) changed by ${writePath}(${JSON.stringify(writeArgs)}), which no topic it watches woke (it now answers ${answer}; it watches ${JSON.stringify(watched.map((topic) => formatColumnTopic(topic)))}; the write published ${JSON.stringify(published.map((topic) => formatColumnTopic(topic)))})`,
        );
    }
    read.answer = answer;
    // A read that now answers an error, or names no topic, keeps the topics it watched, since no write it watched is
    // Gone
    const topics = getTopicsOf(outcome.headers, read.path);
    if (outcome.ok && topics.length > 0) read.topics = topics;
  }, Promise.resolve());

// Calls a procedure through its caller and, if it published anything or is a mutation, asks every read again. A query
// That published nothing is a read, kept for the rerun; a call that published is a write, which a query can be, and is
// Never asked again. A mutation is asked whether or not it published: a write made outside the recorder publishes
// Nothing, and that miss is what the check exists to find
const invokeProcedure = async (
  createCaller: RawCallerFactory,
  router: AnyRouter,
  context: Context,
  path: string,
  args: unknown,
) => {
  const outcome = await callProcedure(createCaller, router, context, path, args);
  wakeCheck.calledProcedures.add(router._def.procedures[path]);
  for (const [name, value] of outcome.headers) context.responseHeaders.append(name, value);
  const publishes = outcome.published.length;
  const procedureType = router._def.procedures[path]?._def.type;
  if (publishes > 0) wakeCheck.counts.writes++;
  if (publishes > 0 || procedureType === "mutation") {
    const mark = MockPublishedTopics.length;
    await rerunReads(outcome.published, path, args);
    // A reread's own publishes are not the call's, so they leave the record of what the call published
    MockPublishedTopics.length = mark;
  }
  if (outcome.ok && publishes === 0 && procedureType === "query") {
    const topics = getTopicsOf(outcome.headers, path);
    if (topics.length > 0)
      wakeCheck.reads.set(JSON.stringify([path, args, context.user?.id ?? null]), {
        answer: getAnswer(outcome),
        args,
        context,
        createCaller,
        path,
        router,
        topics,
      });
  }
  if (!outcome.ok) throw outcome.error;
  return outcome.value;
};

// A caller whose every procedure call runs through the wake check. The proxy answers each property with its path, so a
// Call Names the procedure it runs, and a property that is a router's namespace answers a further proxy
export const createWakeCheckedCaller = (
  createCaller: RawCallerFactory,
  router: AnyRouter,
  context: Context,
): unknown => {
  const navigate = (segments: string[]): unknown =>
    new Proxy(() => undefined, {
      apply: (_target, _thisArgument, args: unknown[]) =>
        invokeProcedure(createCaller, router, context, segments.join("."), args[0]),
      get: (_target, key) => (typeof key === "string" && key !== "then" ? navigate([...segments, key]) : undefined),
    });
  return navigate([]);
};

describe.todo("createWakeCheckedCaller");
