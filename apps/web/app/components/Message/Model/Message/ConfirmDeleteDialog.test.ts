// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import MessageModelMessageConfirmDeleteDialog from "#src/components/Message/Model/Message/ConfirmDeleteDialog.vue";
import { clickDialogButton } from "#src/components/Ui/clickDialogButton.test";
import { createOptimisticMessage } from "#src/services/message/createOptimisticMessage";
import { createUser } from "#src/services/message/user/createUser.test";
import { TEST_TRPC_ERROR } from "#src/services/trpc/constants.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useDataStore } from "#src/store/message/data";
import { useMessageDialogStore } from "#src/store/message/dialog";
import { useUserStore } from "#src/store/message/user/index";
import { setRouteId } from "#src/util/router/setRouteId.test";
import { MessageType } from "@esposter/db-schema";
import { DOMWrapper, flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

describe("messageModelMessageConfirmDeleteDialog", () => {
  const { trpcMsw } = setupMswTrpc();
  const roomId = v7();
  const userId = v7();
  const message = "";
  const creator = createUser({ id: userId });

  test("keeps the message a rejected delete leaves, with the messages that arrived meanwhile", async () => {
    expect.hasAssertions();

    const { promise: deleteRequested, resolve: signalDeleteRequested } = Promise.withResolvers<void>();
    const { promise: deleteReleased, resolve: releaseDelete } = Promise.withResolvers<void>();
    trpcMsw.message.deleteMessage.mutation(async () => {
      signalDeleteRequested();
      await deleteReleased;
      throw TEST_TRPC_ERROR;
    });
    // The dialog is drawn in the body, outside the component, so its confirm is found there by its label
    await mountSuspendedInHost(MessageModelMessageConfirmDeleteDialog, { attachTo: document.body });
    setRouteId(roomId);
    const dataStore = useDataStore();
    const { items } = storeToRefs(dataStore);
    const { getSlice } = dataStore;
    const userStore = useUserStore();
    const { storeUser } = userStore;
    // The dialog renders only once the message's author resolves, and the delete is answered from it
    storeUser(creator);
    const messageDialogStore = useMessageDialogStore();
    const { deletingMessageId } = storeToRefs(messageDialogStore);
    // The delete is sent by the room-assigned id, which an optimistic bubble has not been given
    const deletedMessage = {
      ...createOptimisticMessage({ message, roomId, type: MessageType.Message }, userId),
      id: 1,
    };
    getSlice(roomId).items.value = [deletedMessage];
    deletingMessageId.value = deletedMessage.id;
    await flushPromises();

    await clickDialogButton(new DOMWrapper(document.body), "Delete");
    await deleteRequested;
    // A message a subscription delivered while the delete was in flight
    const arrivedMessage = createOptimisticMessage({ message, roomId, type: MessageType.Message }, userId);
    getSlice(roomId).items.value = [deletedMessage, arrivedMessage];
    releaseDelete();
    await flushPromises();

    expect(items.value.map(({ id }) => id)).toStrictEqual([deletedMessage.id, arrivedMessage.id]);
  });
});
