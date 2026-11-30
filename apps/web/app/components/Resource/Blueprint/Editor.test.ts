// @vitest-environment nuxt
import type { UiMenuItem } from "#src/models/ui/UiMenuItem";

import { createEmptyBlueprint } from "#shared/services/resource/blueprint/createEmptyBlueprint";
import { createResourceListItem } from "#shared/services/resource/list/createResourceListItem.test";
import ResourceBlueprintEditor from "#src/components/Resource/Blueprint/Editor.vue";
import UiSelect from "#src/components/Ui/Select/Index.vue";
import { useReadOpenResource } from "#src/composables/resource/useReadOpenResource";
import { showOpenFilePicker } from "#src/services/file/showOpenFilePicker";
import { PortableFormatMap } from "#src/services/resource/PortableFormatMap";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useBlueprintStore } from "#src/store/resource/blueprint/index";
import { ResourceType } from "@esposter/db-schema";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { assert, beforeEach, describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/file/showOpenFilePicker"), () => ({
  showOpenFilePicker: vi.fn<typeof showOpenFilePicker>(),
}));

describe("resourceBlueprintEditor", () => {
  const { trpcMsw } = setupMswTrpc();
  const resourceId = v7();

  beforeEach(async () => {
    Object.assign(useRouter().currentRoute.value.params, { id: resourceId });
    trpcMsw.resource.readResource.query(() => ({
      ...createResourceListItem({ id: resourceId, resourceType: ResourceType.Blueprint }),
      favorite: null,
      publication: null,
    }));
    trpcMsw.blueprint.readResourceContent.query(() => createEmptyBlueprint());
    trpcMsw.resource.saveResourceRevision.mutation(() => 1);
    trpcMsw.resource.readSnapshotHistory.query(() => []);
    const { readResource } = useReadOpenResource();
    await readResource();
  });

  // A deploy runs the saved manifest, so while the text on screen differs from it the deploy would run something
  // Other than what the owner is looking at
  test("keeps Deploy from running while the manifest has unsaved edits", async () => {
    expect.hasAssertions();

    const component = await mountSuspended(ResourceBlueprintEditor);
    const findDeployButton = () => component.findAll("button").find((button) => button.text() === "Deploy");
    const deployButton = findDeployButton();
    assert.exists(deployButton);

    expect(deployButton.attributes("disabled")).toBeUndefined();

    await component.get("textarea").setValue("{}");
    const dirtyDeployButton = findDeployButton();
    assert.exists(dirtyDeployButton);

    expect(dirtyDeployButton.attributes("disabled")).toBeDefined();
  });

  // An imported manifest is shown as text the owner has not saved, in place of the text the Editor held
  test("importing a manifest fills the editor with the imported text", async () => {
    expect.hasAssertions();

    const importedManifest = { entries: [{ key: "notes", name: "Kickoff", type: ResourceType.Note }], parameters: [] };
    const importedJson = JSON.stringify(importedManifest, null, 2);
    vi.mocked(showOpenFilePicker).mockResolvedValue([
      { getFile: () => Promise.resolve(new File([importedJson], "Launch.json")) },
    ] as never);
    const component = await mountSuspended(ResourceBlueprintEditor);
    const [manifestFormat] = PortableFormatMap[ResourceType.Blueprint];
    assert.exists(manifestFormat?.import);
    await manifestFormat.import();
    await flushPromises();

    expect(component.get("textarea").element.value).toBe(importedJson);
  });

  // Save is what makes an imported manifest the saved one, and until it does Deploy stays off
  test("deploy stays disabled until an imported manifest is saved", async () => {
    expect.hasAssertions();

    const importedManifest = { entries: [{ key: "notes", name: "Kickoff", type: ResourceType.Note }], parameters: [] };
    vi.mocked(showOpenFilePicker).mockResolvedValue([
      { getFile: () => Promise.resolve(new File([JSON.stringify(importedManifest)], "Launch.json")) },
    ] as never);
    const { promise: saveRequested, resolve: signalSaveRequested } = Promise.withResolvers<void>();
    const { promise: saveReleased, resolve: releaseSave } = Promise.withResolvers<void>();
    trpcMsw.blueprint.saveResourceContent.mutation(async () => {
      signalSaveRequested();
      await saveReleased;
      return createResourceListItem({ id: resourceId, resourceType: ResourceType.Blueprint });
    });
    const component = await mountSuspended(ResourceBlueprintEditor);
    const blueprintStore = useBlueprintStore();
    const { isManifestDirty } = storeToRefs(blueprintStore);
    const [manifestFormat] = PortableFormatMap[ResourceType.Blueprint];
    assert.exists(manifestFormat?.import);
    await manifestFormat.import();
    await flushPromises();
    const findDeployButton = () => component.findAll("button").find((button) => button.text() === "Deploy");
    const dirtyDeployButton = findDeployButton();
    assert.exists(dirtyDeployButton);

    expect(dirtyDeployButton.attributes("disabled")).toBeDefined();

    const saveButton = component.findAll("button").find((button) => button.text() === "Save");
    assert.exists(saveButton);
    await saveButton.trigger("click");
    // The save is held in flight, so the Deploy button turns on from the manifest the store adopted as the save was
    // Sent
    await saveRequested;
    await nextTick();
    const savedDeployButton = findDeployButton();
    assert.exists(savedDeployButton);

    expect(isManifestDirty.value).toBe(false);
    expect(savedDeployButton.attributes("disabled")).toBeUndefined();

    releaseSave();
    await flushPromises();
  });

  // The import takes a revision of the manifest it replaces before it fills the Editor, so the save that follows
  // Always has that manifest in history to return to
  test("saving an imported manifest keeps the previous one in version history", async () => {
    expect.hasAssertions();

    const importedManifest = { entries: [{ key: "notes", name: "Kickoff", type: ResourceType.Note }], parameters: [] };
    vi.mocked(showOpenFilePicker).mockResolvedValue([
      { getFile: () => Promise.resolve(new File([JSON.stringify(importedManifest)], "Launch.json")) },
    ] as never);
    const writes: string[] = [];
    trpcMsw.resource.saveResourceRevision.mutation(() => {
      writes.push("revision");
      return 1;
    });
    const { promise: isContentSaved, resolve: onContentSaved } = Promise.withResolvers<void>();
    trpcMsw.blueprint.saveResourceContent.mutation(() => {
      writes.push("save");
      onContentSaved();
      return createResourceListItem({ id: resourceId, resourceType: ResourceType.Blueprint });
    });
    const component = await mountSuspended(ResourceBlueprintEditor);
    const [manifestFormat] = PortableFormatMap[ResourceType.Blueprint];
    assert.exists(manifestFormat?.import);
    await manifestFormat.import();
    await flushPromises();
    const saveButton = component.findAll("button").find((button) => button.text() === "Save");
    assert.exists(saveButton);
    await saveButton.trigger("click");
    await isContentSaved;

    expect(writes).toStrictEqual(["revision", "save"]);
  });

  // A listed parameter is drawn as a choice of its values with its default chosen, where a text field would take any
  // Text
  test("the dialog offers a listed parameter as a choice", async () => {
    expect.hasAssertions();

    trpcMsw.blueprint.readResourceContent.query(() => ({
      entries: [{ key: "a", name: "{{parameter:region}}", type: ResourceType.Webpage }],
      parameters: [
        { allowedValues: ["North", "South"], defaultValue: "North", description: "", key: "region", title: "" },
      ],
    }));
    const component = await mountSuspended(ResourceBlueprintEditor);
    const deployButton = component.findAll("button").find((button) => button.text() === "Deploy");
    assert.exists(deployButton);
    await deployButton.trigger("click");
    await flushPromises();
    const choice = component.findComponent(UiSelect).props() as { items: UiMenuItem<string>[]; modelValue: string };

    expect(choice.items).toStrictEqual([
      { title: "North", value: "North" },
      { title: "South", value: "South" },
    ]);
    expect(choice.modelValue).toBe("North");
  });
});
