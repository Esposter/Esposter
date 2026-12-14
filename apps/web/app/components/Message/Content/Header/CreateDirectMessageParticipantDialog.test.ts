// @vitest-environment nuxt
import type { CreateDirectMessageParticipantsInput } from "#shared/models/db/room/CreateDirectMessageParticipantsInput";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import MessageContentHeaderCreateDirectMessageParticipantDialog from "#src/components/Message/Content/Header/CreateDirectMessageParticipantDialog.vue";
import { useSession } from "#src/services/auth/authClient.test";
import { createFriend } from "#src/services/message/user/createFriend.test";
import { createUser } from "#src/services/message/user/createUser.test";
import { TEST_TRPC_ERROR } from "#src/services/trpc/constants.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useAlertStore } from "#src/store/alert";
import { takeOne } from "@esposter/shared";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { beforeEach, describe, expect, test, vi } from "vitest";

// Mounts the dialog over a room, picks the first friend the picker offers, and submits the add. The update the dialog
// Emits is recorded through a listener, since the mounted dialog is the host's child and holds no emitted events itself
const submitAdd = async (roomId: string) => {
  const onUpdateModelValue = vi.fn<(modelValue: boolean) => void>();
  const component = await mountSuspendedInHost(MessageContentHeaderCreateDirectMessageParticipantDialog, {
    attachTo: document.body,
    attrs: { "onUpdate:modelValue": onUpdateModelValue },
    props: { modelValue: true, roomId },
  });
  await takeOne(component.findAll('[role="option"]'), 0).trigger("click");
  await component.get('button[type="submit"]').trigger("click");
  return { component, onUpdateModelValue };
};

describe("messageContentHeaderCreateDirectMessageParticipantDialog", () => {
  const { trpcMsw } = setupMswTrpc();
  const appUser = createUser();
  const friend = createUser();

  // The dialog awaits `useAuthSession()`, which reads the fetcher form (an object holding `data`), while the friend
  // Store reads `useSessionUserId()`, the ref form, so the double answers both with the same signed-in user
  beforeEach(() => {
    const session = { user: { id: appUser.id } };
    useSession.mockImplementation((fetcher) => (fetcher ? { data: ref(session) } : ref({ data: session })));
  });

  // The picker lists the viewer's friends, so the reads it makes are answered before the dialog is driven
  const answerFriendPicker = () => {
    trpcMsw.block.readBlockedUsers.query(() => []);
    trpcMsw.friend.readFriends.query(() => [createFriend(appUser, friend)]);
    trpcMsw.friendRequest.readFriendRequests.query(() => []);
  };

  test("the add sends the picked friend to the room", async () => {
    expect.hasAssertions();

    answerFriendPicker();
    const { promise: requestedInput, resolve: onRequested } =
      Promise.withResolvers<CreateDirectMessageParticipantsInput>();
    trpcMsw.room.directMessage.createDirectMessageParticipants.mutation(({ input }) => {
      onRequested(input);
      return [];
    });
    const roomId = v7();
    await submitAdd(roomId);
    const sentInput = await requestedInput;
    await flushPromises();

    expect(sentInput).toStrictEqual({ roomId, userIds: [friend.id] });
  });

  // The add the server refuses, submitted with one friend picked, answered by the time this returns
  const submitRefusedAdd = async () => {
    answerFriendPicker();
    const { promise: requested, resolve: onRequested } = Promise.withResolvers<void>();
    trpcMsw.room.directMessage.createDirectMessageParticipants.mutation(() => {
      onRequested();
      throw TEST_TRPC_ERROR;
    });
    const submitted = await submitAdd(v7());
    await requested;
    await flushPromises();

    return submitted;
  };

  // The write is the dialog's own, so a refusal is raised by the dialog's write and nowhere else: without its error
  // Handler the add fails in silence, and the reader is never told it did not happen
  test("a refused add raises the error alert", async () => {
    expect.hasAssertions();

    const alertStore = useAlertStore();
    const { alerts } = storeToRefs(alertStore);
    await submitRefusedAdd();

    expect(alerts.value.map(({ text }) => text)).toStrictEqual([" "]);
  });

  test("a refused add keeps the dialog open on the friend picked", async () => {
    expect.hasAssertions();

    const { onUpdateModelValue } = await submitRefusedAdd();

    expect(onUpdateModelValue).not.toHaveBeenCalled();

    // The picker is drawn in the dialog, which portals into the body outside the mounted host
    // Each option's id ends in the friend it stands for
    const selectedOptions = [...document.body.querySelectorAll<HTMLElement>('[role="option"][aria-selected="true"]')];
    const selectedIds = Array.from(selectedOptions, ({ id }) => id.slice(-friend.id.length));

    expect(selectedIds).toStrictEqual([friend.id]);
  });
});
