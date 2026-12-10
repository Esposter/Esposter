import { createProgramInviteFiles } from "#src/services/resource/program/createProgramInviteFiles";
import { ResourceType } from "@esposter/db-schema";
import { RoutePath } from "@esposter/shared";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

describe(createProgramInviteFiles, () => {
  const surveyPath = RoutePath.View(ResourceType.Survey, "a");
  const token = v7();

  test("keeps every participant when two key values sanitize to one file name", () => {
    expect.hasAssertions();

    const invites = [
      { keyValue: "12/3", row: {}, token },
      { keyValue: "12-3", row: {}, token },
    ];

    expect(Object.keys(createProgramInviteFiles("", surveyPath, invites))).toStrictEqual(["12-3", "12-3-2"]);
  });
});
