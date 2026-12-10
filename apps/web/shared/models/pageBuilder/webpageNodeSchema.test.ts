import { ButtonTarget } from "#shared/models/pageBuilder/ButtonTarget";
import { HtmlTag } from "#shared/models/pageBuilder/HtmlTag";
import { StyleBreakpoint } from "#shared/models/pageBuilder/StyleBreakpoint";
import { StyleState } from "#shared/models/pageBuilder/StyleState";
import { webpageNodeSchema } from "#shared/models/pageBuilder/webpageNodeSchema";
import { WebpageNodeType } from "#shared/models/pageBuilder/WebpageNodeType";
import { NO_SURVEY_ID } from "#shared/services/pageBuilder/constants";
import { createButton } from "#shared/services/pageBuilder/createButton.test";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";
import { z } from "zod";

describe("webpageNodeSchema", () => {
  const STYLE = { [StyleBreakpoint.Base]: { [StyleState.Default]: { color: "#333" } } };

  test("a stored webpage parses under the static node schema", () => {
    expect.hasAssertions();

    // One node of every webpage type, each holding the props the editors store, its style included
    const result = z.array(webpageNodeSchema).safeParse([
      {
        props: {
          elementId: "",
          href: "https://example.com/",
          id: "a",
          label: "a",
          style: STYLE,
          target: ButtonTarget.SameTab,
        },
        type: WebpageNodeType.Button,
      },
      {
        props: {
          elementId: "",
          endsAt: Temporal.Instant.fromEpochMilliseconds(0).toZonedDateTimeISO("UTC").toPlainDate().toString(),
          endText: "",
          id: "b",
          style: STYLE,
        },
        type: WebpageNodeType.Countdown,
      },
      { props: { elementId: "", html: "", id: "c", style: STYLE }, type: WebpageNodeType.CustomHtml },
      {
        props: { alt: "a", decorative: false, elementId: "", id: "d", src: "https://example.com/", style: STYLE },
        type: WebpageNodeType.Image,
      },
      {
        props: {
          children: [
            {
              props: {
                children: [
                  { props: { children: [], elementId: "", id: "e", style: STYLE }, type: WebpageNodeType.Column },
                ],
                elementId: "",
                id: "f",
                style: STYLE,
              },
              type: WebpageNodeType.Columns,
            },
            {
              props: {
                children: [
                  {
                    props: { children: [], elementId: "", id: "g", label: "a", style: STYLE },
                    type: WebpageNodeType.Tab,
                  },
                ],
                elementId: "",
                id: "h",
                style: STYLE,
              },
              type: WebpageNodeType.Tabs,
            },
          ],
          elementId: "",
          id: "i",
          style: STYLE,
          tag: HtmlTag.Section,
        },
        type: WebpageNodeType.Section,
      },
      {
        props: { elementId: "", id: "j", label: "a", style: STYLE, surveyId: NO_SURVEY_ID },
        type: WebpageNodeType.SurveyInvite,
      },
      {
        props: { content: { content: [{ type: "paragraph" }], type: "doc" }, elementId: "", id: "k", style: STYLE },
        type: WebpageNodeType.Text,
      },
      { props: { elementId: "", id: "l", label: "a", style: STYLE, text: "a" }, type: WebpageNodeType.Tooltip },
      { props: { elementId: "", id: "m", style: STYLE, texts: ["a"] }, type: WebpageNodeType.TypedText },
      {
        props: { elementId: "", id: "n", src: "https://example.com/", style: STYLE, title: "a" },
        type: WebpageNodeType.Video,
      },
    ]);

    expect(result.success).toBe(true);
  });

  test("an id that closes the published stylesheet is refused", () => {
    expect.hasAssertions();

    // The id names the node's class inside the published <style>, so this one closes it and opens a script
    const result = webpageNodeSchema.safeParse(createButton("x}</style><script>"));

    expect(result.success).toBe(false);
  });

  test("a UUID id is accepted, the form a minted node id takes", () => {
    expect.hasAssertions();

    const result = webpageNodeSchema.safeParse(createButton(v7()));

    expect(result.success).toBe(true);
  });
});
