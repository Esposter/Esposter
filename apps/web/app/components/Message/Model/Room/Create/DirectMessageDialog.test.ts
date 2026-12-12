// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import MessageModelRoomCreateDirectMessageDialog from "#src/components/Message/Model/Room/Create/DirectMessageDialog.vue";
import { useSession } from "#src/services/auth/authClient.test";
import { createFriend } from "#src/services/message/user/createFriend.test";
import { createUser } from "#src/services/message/user/createUser.test";
import { TEST_TRPC_ERROR } from "#src/services/trpc/constants.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { takeOne } from "@esposter/shared";
import { flushPromises } from "@vue/test-utils";
import { beforeEach, describe, expect, test } from "vitest";

describe("messageModelRoomCreateDirectMessageDialog", () => {
  const { trpcMsw } = setupMswTrpc();
  const friends = [createUser(), createUser()];
  const appUser = createUser();

  // The friends are the other party of each friendship, so the session is the app user the rows pair them with
  beforeEach(() => {
    useSession.mockReturnValue(ref({ data: { user: { id: appUser.id } } }));
  });

  // The create's arrival is awaited rather than a flush, since a call still on its way when the test ends is never
  // Answered in time to be asserted on
  test("keeps the friends picked when the create is refused", async () => {
    expect.hasAssertions();

    trpcMsw.block.readBlockedUsers.query(() => []);
    trpcMsw.friend.readFriends.query(() => friends.map((friend) => createFriend(appUser, friend)));
    trpcMsw.friendRequest.readFriendRequests.query(() => []);
    const { promise: requestedUserIds, resolve: onCreateRequested } = Promise.withResolvers<unknown>();
    trpcMsw.room.directMessage.createDirectMessage.mutation(({ input }) => {
      onCreateRequested(input);
      throw TEST_TRPC_ERROR;
    });
    const component = await mountSuspendedInHost(MessageModelRoomCreateDirectMessageDialog, {
      attachTo: document.body,
      props: { modelValue: true },
    });
    // Both friends are picked from the list, so the picker has to hold several
    const getOptions = () => component.findAll('[role="option"]');
    await takeOne(getOptions(), 0).trigger("click");
    await takeOne(getOptions(), 1).trigger("click");
    await component.get('button[type="submit"]').trigger("click");
    const sentUserIds = await requestedUserIds;
    await flushPromises();

    expect(sentUserIds).toStrictEqual(friends.map(({ id }) => id));
    expect(getOptions().map((option) => option.attributes("aria-selected"))).toStrictEqual(["true", "true"]);
  });
});
