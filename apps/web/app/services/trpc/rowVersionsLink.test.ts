import type { Operation } from "@trpc/client";

import { ROW_VERSIONS_HEADER } from "#shared/services/realtime/constants";
import { formatRowVersionHeaderValue } from "#shared/services/realtime/formatRowVersionHeaderValue";
import { collectRowVersions } from "#src/services/realtime/collectRowVersions";
import { rowVersionsLink } from "#src/services/trpc/rowVersionsLink";
import { runLinkWithResponse } from "#src/services/trpc/runLinkWithResponse.test";
import { usersInAuth } from "@esposter/db-schema";
import { observable, observableToPromise } from "@trpc/server/observable";
import { getTableName } from "drizzle-orm";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

describe(rowVersionsLink, () => {
  const path = "post.createPost";
  const table = getTableName(usersInAuth);
  const rowVersion = { key: { id: v7() }, table, version: 0 };
  const headers = new Headers({ [ROW_VERSIONS_HEADER]: formatRowVersionHeaderValue(path, rowVersion) });

  test.each([
    { expected: [rowVersion], type: "mutation" },
    { expected: [], type: "query" },
  ] as const)("the rows a $type names reach the collector only for a mutation", async ({ expected, type }) => {
    expect.hasAssertions();

    const op = { context: {}, id: 0, input: undefined, path, signal: null, type } satisfies Operation;
    const link = rowVersionsLink({});
    const { rowVersions } = await collectRowVersions(() => runLinkWithResponse(link, op, headers));

    expect(rowVersions).toStrictEqual(expected);
  });

  test("passes a mutation through unchanged when no collector is set", async () => {
    expect.hasAssertions();

    const value = { context: {}, result: { data: true } };
    const op = { context: {}, id: 0, input: undefined, path, signal: null, type: "mutation" } satisfies Operation;
    const link = rowVersionsLink({});
    const result = await observableToPromise(
      link({
        next: () =>
          observable((observer) => {
            observer.next(value);
            observer.complete();
          }),
        op,
      }),
    );

    expect(result).toStrictEqual(value);
  });
});
