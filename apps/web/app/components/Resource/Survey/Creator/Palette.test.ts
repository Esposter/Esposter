// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceSurveyCreatorPalette from "#src/components/Resource/Survey/Creator/Palette.vue";
import { createSurveyTestDocument } from "#src/services/survey/createSurveyTestDocument.test";
import { createSurveyTestPage } from "#src/services/survey/createSurveyTestPage.test";
import { createSurveyTestPanelDynamic } from "#src/services/survey/createSurveyTestPanelDynamic.test";
import { createSurveyTestQuestion } from "#src/services/survey/createSurveyTestQuestion.test";
import { useSurveyCreatorStore } from "#src/store/survey/creator";
import { describe, expect, test } from "vitest";
import {
  createSurveyDocument,
  surveyDocumentSchema,
  SurveyNodeType,
  surveyNodeTypeDefinitionMap,
} from "vue-survey-engine-headless";

describe("resourceSurveyCreatorPalette", () => {
  test("the palette offers every kind but the page, each under its own label", async () => {
    expect.hasAssertions();

    const component = await mountSuspendedInHost(ResourceSurveyCreatorPalette);
    const kinds = Object.values(SurveyNodeType).filter((type) => type !== SurveyNodeType.Page);

    expect(
      component
        .findAll("button:not([aria-expanded])")
        .map((button) => button.text())
        .toSorted(),
    ).toStrictEqual(
      kinds
        .map((type) => surveyNodeTypeDefinitionMap[type].label)
        .toSorted((firstLabel, secondLabel) => firstLabel.localeCompare(secondLabel)),
    );
  });

  test("owner adds a rating question", async () => {
    expect.hasAssertions();

    const surveyCreatorStore = useSurveyCreatorStore();
    const { document, selectedPointer } = storeToRefs(surveyCreatorStore);
    const { load } = surveyCreatorStore;
    load(
      surveyDocumentSchema.parse({
        content: [
          {
            props: {
              children: [
                { props: { id: "first", name: "first" }, type: SurveyNodeType.Text },
                { props: { id: "second", name: "second" }, type: SurveyNodeType.Text },
              ],
              enableIf: "",
              id: "page",
            },
            type: SurveyNodeType.Page,
          },
        ],
        root: { props: { backgroundImage: "" } },
      }),
    );
    const { select } = useSurveyCreatorCommands();
    select("/content/0/props/children/0");
    const component = await mountSuspendedInHost(ResourceSurveyCreatorPalette);

    await component
      .findAll("button:not([aria-expanded])")
      .find((button) => button.text() === surveyNodeTypeDefinitionMap[SurveyNodeType.Rating].label)
      ?.trigger("click");

    expect(document.value.content[0]?.props.children.map(({ type }) => type)).toStrictEqual([
      SurveyNodeType.Text,
      SurveyNodeType.Rating,
      SurveyNodeType.Text,
    ]);
    expect(selectedPointer.value).toBe("/content/0/props/children/1");
  });

  test("owner adds a question to a selected page", async () => {
    expect.hasAssertions();

    const surveyCreatorStore = useSurveyCreatorStore();
    const { document, selectedPointer } = storeToRefs(surveyCreatorStore);
    const { load } = surveyCreatorStore;
    load(
      createSurveyTestDocument([
        createSurveyTestPage([createSurveyTestQuestion("first"), createSurveyTestQuestion("second")]),
      ]),
    );
    const { select } = useSurveyCreatorCommands();
    select("/content/0");
    const component = await mountSuspendedInHost(ResourceSurveyCreatorPalette);

    await component
      .findAll("button:not([aria-expanded])")
      .find((button) => button.text() === surveyNodeTypeDefinitionMap[SurveyNodeType.Text].label)
      ?.trigger("click");

    expect(document.value.content[0]?.props.children).toHaveLength(3);
    expect(selectedPointer.value).toBe("/content/0/props/children/2");
  });

  test("an insertion menu offers only the kinds the slot accepts", async () => {
    expect.hasAssertions();

    const surveyCreatorStore = useSurveyCreatorStore();
    const { load } = surveyCreatorStore;
    load(
      createSurveyTestDocument([
        createSurveyTestPage([createSurveyTestPanelDynamic("panel", [createSurveyTestQuestion("question1")])]),
      ]),
    );
    const { select } = useSurveyCreatorCommands();
    select("/content/0/props/children/0/props/template/0");
    const component = await mountSuspendedInHost(ResourceSurveyCreatorPalette);
    // A dynamic panel's template takes every kind but a page and the two panels
    const untakenKinds = new Set<SurveyNodeType>([
      SurveyNodeType.Page,
      SurveyNodeType.Panel,
      SurveyNodeType.PanelDynamic,
    ]);
    const kinds = Object.values(SurveyNodeType).filter((type) => !untakenKinds.has(type));

    expect(
      component
        .findAll("button:not([aria-expanded])")
        .map((button) => button.text())
        .toSorted((firstLabel, secondLabel) => firstLabel.localeCompare(secondLabel)),
    ).toStrictEqual(
      kinds
        .map((type) => surveyNodeTypeDefinitionMap[type].label)
        .toSorted((firstLabel, secondLabel) => firstLabel.localeCompare(secondLabel)),
    );
  });

  test("a survey with no page has no kind to offer at its top level", async () => {
    expect.hasAssertions();

    const surveyCreatorStore = useSurveyCreatorStore();
    const { load } = surveyCreatorStore;
    // A survey with no page has nothing selected to insert after, so the insertion point is the survey's top level,
    // Which takes pages alone
    load({ ...createSurveyDocument(), content: [] });
    const component = await mountSuspendedInHost(ResourceSurveyCreatorPalette);

    expect(component.findAll("button:not([aria-expanded])").map((button) => button.text())).toStrictEqual([]);
  });
});
