// @vitest-environment nuxt
import { DatasetProviderType } from "#shared/models/dataset/DatasetProviderType";
import { createResourceListItem } from "#shared/services/resource/list/createResourceListItem.test";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import DatasetReferencePicker from "#src/components/Dataset/ReferencePicker.vue";
import { chooseOption } from "#src/components/Ui/chooseOption.test";
import { useSession } from "#src/services/auth/useSession.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { DOMWrapper, flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { assert, describe, expect, test } from "vitest";

describe("datasetReferencePicker", () => {
  const { trpcMsw } = setupMswTrpc();

  // Each provider type lists its own resources, and the list a type left behind can land after the one picked now.
  // Offered under the type on screen, a survey would be picked as a sheet and bound by an id no sheet has
  test("offers only the sources of the provider type on screen when an earlier type's read lands last", async () => {
    expect.hasAssertions();

    const { promise: readGate, resolve: releaseRead } = Promise.withResolvers<void>();
    const survey = createResourceListItem();
    const sheet = createResourceListItem();
    trpcMsw.survey.readResources.query(async () => {
      await readGate;
      return { items: [{ ...survey, favorite: null, publication: null }], nextCursor: "" };
    });
    trpcMsw.sheet.readResources.query(() => ({
      items: [{ ...sheet, favorite: null, publication: null }],
      nextCursor: "",
    }));
    useSession.mockReturnValue(ref({ data: { user: { id: v7() } } }));
    const wrapper = await mountSuspendedInHost(DatasetReferencePicker, { props: { error: "", modelValue: undefined } });
    // The type is the first select the picker draws, and the source is the second, in the column the picker gives it
    await chooseOption(wrapper, DatasetProviderType.Sheet);
    releaseRead();
    await flushPromises();
    const sourceSelect = wrapper.findAll('[role="combobox"]')[1];
    assert.exists(sourceSelect);
    await sourceSelect.trigger("click");
    await flushPromises();

    expect(
      new DOMWrapper(sourceSelect.element.parentElement as Element)
        .findAll('[role="option"]')
        .map((option) => option.attributes("data-id")),
    ).toStrictEqual(["", sheet.id]);
  });
});
