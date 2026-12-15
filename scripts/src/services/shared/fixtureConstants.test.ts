import { describe } from "vitest";

// The one file name the fixture repository tests write, distinguished by extension or nesting where two must coexist
export const TEST_FILENAME = "a";
// The calendar date of the Unix epoch, the one fixed date the tests date a row, a trailer or a proposal with
export const EPOCH_DATE: string = new Date(0).toISOString().slice(0, 10);
// The identity and signing flags of a fixture's test commits, so no commit reads the user's config
export const COMMIT_ARGUMENTS = [
  "-c",
  "user.name=Test",
  "-c",
  "user.email=test@example.com",
  "-c",
  "commit.gpgsign=false",
];

// Fixtures only: a suite here would run again in every file that imports them
describe.todo("constants");
