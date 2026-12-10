import { createProgramInviteHtml } from "#src/services/resource/program/createProgramInviteHtml";
import { ResourceType } from "@esposter/db-schema";
import { RoutePath } from "@esposter/shared";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

describe(createProgramInviteHtml, () => {
  const surveyPath = RoutePath.View(ResourceType.Survey, "a");
  const token = v7();

  test("tokens every link to the survey and fills the merge fields from the row", () => {
    expect.hasAssertions();

    const emailHtml = `<a href="https://esposter.com${surveyPath}">a</a> {{email}}`;

    expect(createProgramInviteHtml(emailHtml, surveyPath, { keyValue: "a", row: { email: "a" }, token })).toBe(
      `<a href="https://esposter.com${surveyPath}?t=${token}">a</a> a`,
    );
  });

  test("leaves a survey path inside longer text alone", () => {
    expect.hasAssertions();

    const emailHtml = `<a href="https://esposter.com${surveyPath}/extra">a</a>`;

    expect(createProgramInviteHtml(emailHtml, surveyPath, { keyValue: "a", row: {}, token })).toBe(emailHtml);
  });
});
