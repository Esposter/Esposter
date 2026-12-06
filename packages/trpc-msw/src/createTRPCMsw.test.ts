/* oxlint-disable typescript/require-await -- runtime: a subscription is an AsyncIterable, which only an async generator
   yields */
import type { StandardSchemaV1 } from "@standard-schema/spec";

import { createTRPCMsw } from "#src/createTRPCMsw";
import { UnhandledProcedureAction } from "#src/models/UnhandledProcedureAction";
import { takeOne } from "@esposter/shared";
import { createTRPCClient, createWSClient, httpBatchLink, httpLink, routerType, splitLink, wsLink } from "@trpc/client";
import { initTRPC, TRPCError } from "@trpc/server";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import superjson from "superjson";
import { afterAll, afterEach, assert, beforeAll, describe, expect, test, vi } from "vitest";
import { z } from "zod";

// A subscription that yields one event and ends, which the WebSocket and the event-stream tests both register
const yieldOne = async function* () {
  yield 1;
};

describe(createTRPCMsw, () => {
  const endpoint = "http://localhost/trpc";
  const webSocketUrl = "ws://localhost/trpc";
  const t = initTRPC.context<{ authorization: string; responseHeaders: Headers }>().create({
    // Visible in every rejection below, which is what proves the real formatter ran rather than a copy of its shape.
    // The stack is the call site of each host, so it is dropped to let a mock body equal the real server body
    errorFormatter: ({ shape }) => {
      const { stack: _stack, ...data } = shape.data;
      return { ...shape, data, message: `formatted ${shape.message}` };
    },
    transformer: superjson,
  });
  // What the chained parsers below have done so far, in the order they did it
  const parserSteps: string[] = [];
  // Every input the Standard Schema validator below has been asked to judge
  const standardValidatorInputs: unknown[] = [];
  // A validator that is only a Standard Schema, so the mock can judge it through that interface alone
  const standardValidator: StandardSchemaV1<{ id: string }> = {
    "~standard": {
      validate: (value) => {
        standardValidatorInputs.push(value);
        return typeof value === "object" && value !== null && "id" in value && typeof value.id === "string"
          ? { value: { id: value.id } }
          : { issues: [{ message: "id must be a string" }] };
      },
      vendor: "test",
      version: 1,
    },
  };
  const router = t.router({
    chained: t.procedure
      .input(async (value: unknown): Promise<{ id: string }> => {
        parserSteps.push("first started");
        await Promise.resolve();
        const input = z.object({ id: z.string() }).parse(value);
        parserSteps.push("first resolved");
        return input;
      })
      .input((value: unknown) => {
        parserSteps.push("second started");
        return z.object({ id: z.string() }).parse(value);
      })
      .query(() => ""),
    events: t.procedure.subscription(async function* () {
      yield 0;
    }),
    nested: t.router({
      deep: t.router({ read: t.procedure.input(z.object({ id: z.string() })).query(() => new Date(0)) }),
      // A procedure named after the method the proxy ends in
      query: t.procedure.query(() => ""),
    }),
    pair: t.procedure.input(z.object({ a: z.string(), b: z.number() })).query(() => ""),
    readAuthorization: t.procedure.query(() => ""),
    registeredLater: t.procedure.query(() => ""),
    standard: t.procedure.input(standardValidator).query(() => ""),
    transformed: t.procedure.input(z.object({ id: z.string().transform((id) => id.trim()) })).query(() => ""),
    unregistered: t.procedure.query(() => ""),
    upload: t.procedure.input(z.instanceof(FormData)).mutation(() => ""),
    write: t.procedure.mutation(() => undefined),
  });
  const onUnhandledProcedureCall = vi.fn<(path: string) => void>();
  const { handlers, reset, trpc } = createTRPCMsw<typeof router, { authorization: string; responseHeaders: Headers }>({
    allowMethodOverride: true,
    createContext: ({ req }) => ({
      authorization: req instanceof Request ? (req.headers.get("authorization") ?? "") : "",
      responseHeaders: new Headers(),
    }),
    endpoint,
    onUnhandledProcedureCall,
    responseMeta: ({ ctx }) => ({ headers: ctx?.responseHeaders ?? new Headers() }),
    router,
    t,
    webSocketUrl,
  });
  const server = setupServer(...handlers);
  const client = createTRPCClient({
    router: routerType<typeof router>(),
    links: [
      splitLink({
        condition: ({ input }) => input instanceof FormData,
        false: httpBatchLink({ headers: { authorization: "a" }, transformer: superjson, url: endpoint }),
        true: httpLink({ transformer: superjson, url: endpoint }),
      }),
    ],
  });

  beforeAll(() => {
    server.listen({ onUnhandledFrame: "error" });
  });

  afterEach(() => {
    parserSteps.length = 0;
    standardValidatorInputs.length = 0;
    onUnhandledProcedureCall.mockClear();
    reset();
    server.resetHandlers();
  });

  afterAll(() => {
    server.close();
  });

  test("#1 #8 #38 #48 answers a batch through the transformer in both directions", async () => {
    expect.hasAssertions();

    const read = vi.fn<(options: { input: { id: string } }) => Date>(() => new Date(0));
    trpc.nested.deep.read.query(read);
    trpc.nested.query.query(() => " ");
    const [date, value] = await Promise.all([client.nested.deep.read.query({ id: "" }), client.nested.query.query()]);

    expect(date).toStrictEqual(new Date(0));
    expect(value).toBe(" ");
    expect(takeOne(read.mock.calls)[0].input).toStrictEqual({ id: "" });
  });

  test("rejects an input the router's own parser rejects before the resolver runs", async () => {
    expect.hasAssertions();

    const read = vi.fn<() => Date>(() => new Date(0));
    trpc.nested.deep.read.query(read);

    // @ts-expect-error The input the real parser exists to reject
    await expect(client.nested.deep.read.query({ id: 0 })).rejects.toThrowErrorMatchingInlineSnapshot(`
      [TRPCClientError: formatted [
        {
          "expected": "string",
          "code": "invalid_type",
          "path": [
            "id"
          ],
          "message": "Invalid input: expected string, received number"
        }
      ]]
    `);
    expect(read).not.toHaveBeenCalled();
  });

  test("answers an input with two issues the way the real server does", async () => {
    expect.hasAssertions();

    trpc.pair.query(() => "");
    const url = `${endpoint}/pair?input=${encodeURIComponent(JSON.stringify({ json: { a: 0, b: "" } }))}`;
    const realResponse = await fetchRequestHandler({
      createContext: () => ({ authorization: "", responseHeaders: new Headers() }),
      endpoint: "/trpc",
      req: new Request(url),
      router,
    });
    const mockResponse = await fetch(url);

    const realBody = await realResponse.json();

    expect(mockResponse.status).toBe(realResponse.status);
    await expect(mockResponse.json()).resolves.toStrictEqual(realBody);
  });

  test("#37 validates input through a Standard Schema validator", async () => {
    expect.hasAssertions();

    trpc.standard.query(() => "");
    await client.standard.query({ id: "" });

    expect(standardValidatorInputs).toStrictEqual([{ id: "" }]);
  });

  test("#37 rejects an input a Standard Schema validator reports issues for", async () => {
    expect.hasAssertions();

    const read = vi.fn<() => string>(() => "");
    trpc.standard.query(read);

    // @ts-expect-error The input the validator exists to reject
    await expect(client.standard.query({ id: 0 })).rejects.toThrowErrorMatchingInlineSnapshot(
      `[TRPCClientError: formatted id must be a string]`,
    );
    expect(read).not.toHaveBeenCalled();
  });

  test("hands the resolver what a transforming parser returns, not the input the client sent", async () => {
    expect.hasAssertions();

    const read = vi.fn<(options: { input: { id: string } }) => string>(() => "");
    trpc.transformed.query(read);
    await client.transformed.query({ id: " a " });

    expect(takeOne(read.mock.calls)[0].input).toStrictEqual({ id: "a" });
  });

  test("runs chained parsers in order, each after the one before it resolves", async () => {
    expect.hasAssertions();

    trpc.chained.query(() => "");
    await client.chained.query({ id: "" });

    expect(parserSteps).toStrictEqual(["first started", "first resolved", "second started"]);
  });

  test("runs no chained parser after one rejects", async () => {
    expect.hasAssertions();

    trpc.chained.query(() => "");

    // @ts-expect-error The input the first parser exists to reject
    await expect(client.chained.query({ id: 0 })).rejects.toThrowErrorMatchingInlineSnapshot(`
      [TRPCClientError: formatted [
        {
          "expected": "string",
          "code": "invalid_type",
          "path": [
            "id"
          ],
          "message": "Invalid input: expected string, received number"
        }
      ]]
    `);
    expect(parserSteps).toStrictEqual(["first started"]);
  });

  test("#43 reads FormData mutation input", async () => {
    expect.hasAssertions();

    trpc.upload.mutation(({ input }) => {
      const value = input.get("");
      return typeof value === "string" ? value : "";
    });
    const formData = new FormData();
    formData.set("", " ");

    await expect(client.upload.mutate(formData)).resolves.toBe(" ");
  });

  test("#45 #36 answers a mutation with no input and no output", async () => {
    expect.hasAssertions();

    trpc.write.mutation(() => undefined);

    await expect(client.write.mutate()).resolves.toBeUndefined();
  });

  test("#13 rejects with the error the resolver throws, shaped by the real formatter", async () => {
    expect.hasAssertions();

    trpc.write.mutation(() => {
      throw new TRPCError({ code: "CONFLICT", message: "" });
    });

    await expect(client.write.mutate()).rejects.toThrowErrorMatchingInlineSnapshot(`[TRPCClientError: formatted ]`);
  });

  test("rejects a procedure with no resolver registered", async () => {
    expect.hasAssertions();

    await expect(client.unregistered.query()).rejects.toThrowErrorMatchingInlineSnapshot(
      `[TRPCClientError: formatted No procedure found on path "unregistered"]`,
    );
  });

  test("reports a call no resolver answers, and not a resolver's own NOT_FOUND", async () => {
    expect.hasAssertions();

    trpc.write.mutation(() => {
      throw new TRPCError({ code: "NOT_FOUND", message: "" });
    });

    await expect(client.write.mutate()).rejects.toThrowErrorMatchingInlineSnapshot(`[TRPCClientError: formatted ]`);
    await expect(client.unregistered.query()).rejects.toThrowErrorMatchingInlineSnapshot(
      `[TRPCClientError: formatted No procedure found on path "unregistered"]`,
    );

    expect(onUnhandledProcedureCall).toHaveBeenCalledExactlyOnceWith("unregistered");
  });

  test("forgets every resolver on reset", async () => {
    expect.hasAssertions();

    trpc.write.mutation(() => undefined);
    reset();

    await expect(client.write.mutate()).rejects.toThrowErrorMatchingInlineSnapshot(
      `[TRPCClientError: formatted No "mutation"-procedure on path "write"]`,
    );
  });

  test("answers a procedure registered after an earlier call reached the router", async () => {
    expect.hasAssertions();

    await expect(client.registeredLater.query()).rejects.toThrowErrorMatchingInlineSnapshot(
      `[TRPCClientError: formatted No procedure found on path "registeredLater"]`,
    );

    trpc.registeredLater.query(() => "");

    await expect(client.registeredLater.query()).resolves.toBe("");
  });

  test("#49 hands the resolver the context built from the request", async () => {
    expect.hasAssertions();

    trpc.readAuthorization.query(({ ctx }) => ctx.authorization);

    await expect(client.readAuthorization.query()).resolves.toBe("a");
  });

  test("sends the headers a mutation's resolver appends to its context on the response", async () => {
    expect.hasAssertions();

    trpc.write.mutation(({ ctx }) => {
      ctx.responseHeaders.append("a", "a");
      ctx.responseHeaders.append("a", "b");
      return undefined;
    });
    const response = await fetch(`${endpoint}/write`, {
      body: JSON.stringify({ json: null }),
      headers: { "content-type": "application/json" },
      method: "POST",
    });

    expect(response.headers.get("a")).toBe("a, b");
  });

  test("#46 answers a query sent as a POST", async () => {
    expect.hasAssertions();

    const postClient = createTRPCClient({
      router: routerType<typeof router>(),
      links: [httpLink({ methodOverride: "POST", transformer: superjson, url: endpoint })],
    });
    trpc.nested.query.query(() => " ");

    await expect(postClient.nested.query.query()).resolves.toBe(" ");
  });

  test("#51 passes a request naming no registered procedure on when told to bypass", async () => {
    expect.hasAssertions();

    const bypassMsw = createTRPCMsw<typeof router>({
      endpoint,
      onUnhandledProcedure: UnhandledProcedureAction.Bypass,
      t: initTRPC.create({ transformer: superjson }),
    });
    server.use(
      ...bypassMsw.handlers,
      http.all(`${endpoint}/*`, () => HttpResponse.json({ result: { data: { json: " " } } })),
    );

    await expect(client.nested.query.query()).resolves.toBe(" ");
  });

  test("#19 streams a subscription over a WebSocket, including one registered after the socket opened", async () => {
    expect.hasAssertions();

    const webSocketClient = createWSClient({ url: webSocketUrl });
    const webSocketTRPCClient = createTRPCClient({
      router: routerType<typeof router>(),
      links: [wsLink({ client: webSocketClient, transformer: superjson })],
    });
    trpc.nested.query.query(() => " ");
    await webSocketTRPCClient.nested.query.query();
    trpc.events.subscription(yieldOne);
    const { promise, resolve } = Promise.withResolvers<number>();
    const subscription = webSocketTRPCClient.events.subscribe(undefined, { onData: resolve });

    await expect(promise).resolves.toBe(1);

    subscription.unsubscribe();
    await webSocketClient.close();
  });

  test("streams a subscription as server-sent events", async () => {
    expect.hasAssertions();

    trpc.events.subscription(yieldOne);
    const response = await fetch(`${endpoint}/events`, { headers: { accept: "text/event-stream" } });
    assert.exists(response.body);
    let text = "";
    // The stream opens with a connected event and stays open, so it is read until the yielded value has arrived
    for await (const chunk of response.body.pipeThrough(new TextDecoderStream())) {
      text += chunk;
      if (text.includes("json")) break;
    }

    expect(text).toMatchInlineSnapshot(`
      "event: connected
      data: {}


      data: {"json":1}
      "
    `);
  });
});
