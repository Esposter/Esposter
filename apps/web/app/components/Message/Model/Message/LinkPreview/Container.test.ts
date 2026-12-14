// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import MessageModelMessageLinkPreviewConfirmRemoveDialog from "#src/components/Message/Model/Message/LinkPreview/ConfirmRemoveDialog.vue";
import MessageModelMessageLinkPreviewContainer from "#src/components/Message/Model/Message/LinkPreview/Container.vue";
import { createOptimisticMessage } from "#src/services/message/createOptimisticMessage";
import { findButton } from "#src/services/shared/findButton.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useDataStore } from "#src/store/message/data";
import { useLinkPreviewDialogStore } from "#src/store/message/linkPreviewDialog";
import { setRouteId } from "#src/util/router/setRouteId.test";
import { MessageType } from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { assert, describe, expect, test } from "vitest";

describe("messageModelMessageLinkPreviewContainer", () => {
  const { trpcMsw } = setupMswTrpc();
  const roomId = v7();
  const otherRoomId = v7();
  const url = "url";
  const linkPreviewResponse = { favicons: [], mediaType: "", url };
  const hiddenClass = "op-0";

  // The thread pane renders messages of a room other than the one on screen, so the removal reads the message out
  // Of its own room's slice — the room on screen holds nothing for it to take the embeds off
  test("removes the embeds of a message in a room other than the one on screen once the room answers", async () => {
    expect.hasAssertions();

    const { promise: deleteGate, resolve: answerDelete } = Promise.withResolvers<void>();
    // The room numbers the message it holds, so the removal names a positive id rather than a bubble's negative one
    const message = {
      ...createOptimisticMessage({ roomId: otherRoomId, type: MessageType.Message }, v7()),
      id: 1,
      linkPreviewResponse,
    };
    trpcMsw.message.deleteLinkPreviewResponse.mutation(async () => {
      await deleteGate;
      return { ...message, linkPreviewResponse: null, version: 1 };
    });
    const component = await mountSuspendedInHost(MessageModelMessageLinkPreviewConfirmRemoveDialog);
    setRouteId(roomId);
    const dataStore = useDataStore();
    const { getSlice } = dataStore;
    const { items } = getSlice(otherRoomId);
    items.value = [message];
    const linkPreviewDialogStore = useLinkPreviewDialogStore();
    const { removingMessageId, removingRoomId } = storeToRefs(linkPreviewDialogStore);
    removingRoomId.value = otherRoomId;
    removingMessageId.value = message.id;
    await flushPromises();
    findButton(component, "Remove All Embeds").click();
    await flushPromises();

    expect(takeOne(items.value).linkPreviewResponse).toStrictEqual(linkPreviewResponse);

    answerDelete();
    await flushPromises();

    expect(takeOne(items.value).linkPreviewResponse).toBeNull();
  });

  // The remove button is faded out until the pointer is over the embed or the keyboard reaches it
  test("shows the remove button while the pointer is over the embed", async () => {
    expect.hasAssertions();

    const message = createOptimisticMessage({ roomId, type: MessageType.Message }, v7());
    const component = await mountSuspendedInHost(MessageModelMessageLinkPreviewContainer, {
      props: { linkPreviewResponse, messageId: message.id, roomId: message.roomId },
    });
    // The hover is the container's own, the element the remove button sits in, so it is dispatched there
    const removeButton = component.get('[aria-label="Remove embeds"]');
    const embed = removeButton.element.parentElement;
    assert.exists(embed);

    expect(removeButton.classes()).toContain(hiddenClass);

    embed.dispatchEvent(new Event("mouseenter"));
    await nextTick();

    expect(removeButton.classes()).not.toContain(hiddenClass);

    embed.dispatchEvent(new Event("mouseleave"));
    await nextTick();

    expect(removeButton.classes()).toContain(hiddenClass);
  });
});
