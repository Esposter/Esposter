import type { Database, Topic } from "@esposter/db-schema";

import { computeReadTopics, recordStatements } from "@esposter/db";
import { getWokenTopics, MockPublishedTopics } from "@esposter/db-mock";
import { describe } from "vitest";

// The topics a reader watches that the publishes made so far wake. The reader's statements run through the recorder
// Over the given database, so the topics its queries read are named the way the web names them for the same query, and
// The wake rule is the one the Topic objects apply. It lives here rather than in db-mock, since the recorder comes from
// `@esposter/db`, which devDepends on db-mock
export const getReaderWakes = async (
  database: Database,
  read: (recorded: Database) => Promise<unknown>,
): Promise<Topic[]> => {
  const recorded = recordStatements(database);
  await read(recorded.database);
  return getWokenTopics(await computeReadTopics(recorded.statements), MockPublishedTopics);
};

describe.todo("getReaderWakes");
