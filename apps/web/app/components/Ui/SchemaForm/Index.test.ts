// @vitest-environment nuxt
import { createResourceLinkSchema } from "#shared/services/resource/link/createResourceLinkSchema";
import { createResourceListItem } from "#shared/services/resource/list/createResourceListItem.test";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceLinkSelect from "#src/components/Resource/Link/Select.vue";
import { chooseOption } from "#src/components/Ui/driveFields.test";
import UiSchemaForm from "#src/components/Ui/SchemaForm/Index.vue";
import UiSchemaFormText from "#src/components/Ui/SchemaForm/Text.vue";
import UiSelect from "#src/components/Ui/Select/Index.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { UiStyles } from "#src/models/ui/UiStyle";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { ResourceLinkType, ResourceType } from "@esposter/db-schema";
import { noop, takeOne } from "@esposter/shared";
import { flushPromises } from "@vue/test-utils";
import { afterEach, describe, expect, test, vi } from "vitest";
import { z } from "zod";

describe("uiSchemaForm", () => {
  const { trpcMsw } = setupMswTrpc();

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const message = "message";
    const schema = z.object({ name: z.string().refine((name) => name !== " ", message) });
    const arraySchema = z.object({ items: z.array(z.object({ name: z.string() })) });
    const linkSchema = z.object({ name: z.string(), surveyId: createResourceLinkSchema(ResourceLinkType.Survey) });

    test("draws a resource link as the shared select of the owner's resources of its type, beside a plain field as text", async () => {
      expect.hasAssertions();

      const survey = createResourceListItem({ resourceType: ResourceType.Survey });
      const surveyRow = { ...survey, favorite: null, publication: null };
      trpcMsw.survey.readResources.query(() => ({ items: [surveyRow], nextCursor: "" }));
      trpcMsw.resource.readResource.query(() => surveyRow);
      const component = await mountSuspendedInHost(UiSchemaForm, {
        props: { modelValue: { name: "", surveyId: survey.id }, schema: linkSchema },
      });
      await flushPromises();

      expect(component.findAllComponents(UiSchemaFormText)).toHaveLength(1);
      expect(component.findComponent(ResourceLinkSelect).props("resources")).toStrictEqual({
        items: [{ meaning: UiIconMeaning.Survey, title: survey.name, value: survey.id }],
        nextCursor: "",
      });
    });

    test("draws a string as the library's text field named by its title, and writes what is typed", async () => {
      expect.hasAssertions();

      const onUpdateModelValue = vi.fn<(modelValue: unknown) => void>();
      const component = await mountSuspendedInHost(UiSchemaForm, {
        attrs: { "onUpdate:modelValue": onUpdateModelValue },
        props: { modelValue: { name: "" }, schema },
      });
      await flushPromises();
      const input = component.get("input");
      await input.setValue("a");
      await flushPromises();

      expect(component.text()).toBe("Name");
      expect(onUpdateModelValue.mock.lastCall).toStrictEqual([{ name: "a" }]);
    });

    test("#2025 and PR 2623: renders its fields without Vue proxying the renderer components", async () => {
      expect.hasAssertions();

      const warn = vi.spyOn(console, "warn").mockImplementation(noop);
      await mountSuspendedInHost(UiSchemaForm, { props: { modelValue: { name: "" }, schema } });
      await flushPromises();

      // Only the proxy warning: Nuxt's mount always hands Vue Test Utils its mocks, which it applies as a mixin that an
      // Options API free Vue warns about on every mount
      expect(warn.mock.calls.filter(([warning]) => String(warning).includes("made a reactive object"))).toStrictEqual(
        [],
      );
    });

    test("draws the variant its data carries though the data holds more than the schema and a field is emptied, and redraws the fields of the variant chosen", async () => {
      expect.hasAssertions();

      const unionValidationSchema = z.discriminatedUnion("type", [
        z.object({ name: z.string().min(1), type: z.literal("Text").readonly() }),
        z.object({ name: z.string().min(1), step: z.number(), type: z.literal("Count").readonly() }),
      ]);
      const onUpdateModelValue = vi.fn<(modelValue: unknown) => void>();
      const component = await mountSuspendedInHost(UiSchemaForm, {
        props: {
          modelValue: { id: "id", name: "", step: 1, type: "Count" },
          "onUpdate:modelValue": (modelValue: unknown) => {
            onUpdateModelValue(modelValue);
            return component.setProps({ modelValue });
          },
          schema: unionValidationSchema,
        },
      });
      await flushPromises();
      // The select is generic, so its props read as `never`; the model it holds is a string here
      const getSelectModelValue = () =>
        (component.findComponent(UiSelect).props() as { modelValue?: string }).modelValue;

      expect(getSelectModelValue()).toBe("1");
      expect(component.findAllComponents(UiSchemaFormText)).toHaveLength(2);

      await chooseOption(component, "0");
      await flushPromises();

      expect(onUpdateModelValue.mock.lastCall).toStrictEqual([{ id: "id", name: "", type: "Text" }]);
      expect(getSelectModelValue()).toBe("0");
      expect(component.findAllComponents(UiSchemaFormText)).toHaveLength(1);
    });

    test("draws the options a schema names as plain titles, with no mark the schema never gave them", async () => {
      expect.hasAssertions();

      const component = await mountSuspendedInHost(UiSchemaForm, {
        props: { modelValue: { size: "standard" }, schema: z.object({ size: z.enum(["standard", "detailed"]) }) },
      });
      await flushPromises();

      expect((component.findComponent(UiSelect).props() as { items: unknown }).items).toStrictEqual([
        { title: "Standard", value: "standard" },
        { title: "Detailed", value: "detailed" },
      ]);
    });

    test("draws the ranked fields of a schema with a node nothing draws, and no notice for that node", async () => {
      expect.hasAssertions();

      const nothingSchema = z.object({ name: z.string(), nothing: z.null() });
      const component = await mountSuspendedInHost(UiSchemaForm, {
        props: { modelValue: { name: "", nothing: null }, schema: nothingSchema },
      });
      await flushPromises();

      expect(component.findAll("input")).toHaveLength(1);
      expect(component.text()).toBe("Name");
    });

    test("#2003: editing a field nested in a list changes the form's value once, at its own path", async () => {
      expect.hasAssertions();

      const onUpdateModelValue = vi.fn<(modelValue: unknown) => void>();
      const component = await mountSuspendedInHost(UiSchemaForm, {
        attrs: { "onUpdate:modelValue": onUpdateModelValue },
        props: { modelValue: { items: [{ name: "" }, { name: "" }] }, schema: arraySchema },
      });
      await flushPromises();
      const secondItemInput = takeOne(component.findAll("input"), 1);
      await secondItemInput.setValue("a");
      await flushPromises();

      expect(onUpdateModelValue.mock.calls).toStrictEqual([[{ items: [{ name: "" }, { name: "a" }] }]]);
    });

    test("shows the Zod schema's issue on the field at its path once the field is changed", async () => {
      expect.hasAssertions();

      const component = await mountSuspendedInHost(UiSchemaForm, {
        props: {
          modelValue: { name: "" },
          "onUpdate:modelValue": (modelValue: unknown) => component.setProps({ modelValue }),
          schema,
        },
      });
      await flushPromises();

      expect(component.text()).not.toContain(message);

      await component.get("input").setValue(" ");
      await flushPromises();

      expect(component.get('[role="alert"]').text()).toBe(message);
      expect(component.get("input").attributes("aria-invalid")).toBe("true");
    });

    test("draws a nested object as a group of its fields, and writes at its nested path", async () => {
      expect.hasAssertions();

      const nestedSchema = z.object({ nested: z.object({ name: z.string() }) });
      const onUpdateModelValue = vi.fn<(modelValue: unknown) => void>();
      const component = await mountSuspendedInHost(UiSchemaForm, {
        attrs: { "onUpdate:modelValue": onUpdateModelValue },
        props: { modelValue: { nested: { name: "" } }, schema: nestedSchema },
      });
      await flushPromises();
      await component.get("input").setValue("a");
      await flushPromises();

      const group = component.get('[role="group"]');

      expect(component.get(`#${group.attributes("aria-labelledby")}`).text()).toBe("Nested");
      expect(onUpdateModelValue.mock.lastCall).toStrictEqual([{ nested: { name: "a" } }]);
    });

    test("adds an array item at the end", async () => {
      expect.hasAssertions();

      const onUpdateModelValue = vi.fn<(modelValue: unknown) => void>();
      const component = await mountSuspendedInHost(UiSchemaForm, {
        attrs: { "onUpdate:modelValue": onUpdateModelValue },
        props: { modelValue: { items: [] }, schema: arraySchema },
      });
      await flushPromises();
      await component.get('button[aria-label="Add Items"]').trigger("click");
      await flushPromises();

      expect(onUpdateModelValue.mock.lastCall).toStrictEqual([{ items: [{}] }]);
    });

    test("moves an array item down", async () => {
      expect.hasAssertions();

      const onUpdateModelValue = vi.fn<(modelValue: unknown) => void>();
      const component = await mountSuspendedInHost(UiSchemaForm, {
        attrs: { "onUpdate:modelValue": onUpdateModelValue },
        props: { modelValue: { items: [{ name: "" }, { name: " " }] }, schema: arraySchema },
      });
      await flushPromises();
      await component.get('button[aria-label="Move Items 1 down"]').trigger("click");
      await flushPromises();

      expect(onUpdateModelValue.mock.lastCall).toStrictEqual([{ items: [{ name: " " }, { name: "" }] }]);
    });

    test("removes an array item", async () => {
      expect.hasAssertions();

      const onUpdateModelValue = vi.fn<(modelValue: unknown) => void>();
      const component = await mountSuspendedInHost(UiSchemaForm, {
        attrs: { "onUpdate:modelValue": onUpdateModelValue },
        props: { modelValue: { items: [{ name: "" }] }, schema: arraySchema },
      });
      await flushPromises();
      await component.get('button[aria-label="Remove Items 1"]').trigger("click");
      await flushPromises();

      expect(onUpdateModelValue.mock.lastCall).toStrictEqual([{ items: [] }]);
    });
  });
});
