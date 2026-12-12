// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import { createCallRoomMember } from "#src/components/Message/Content/Call/JoinNotice/createCallRoomMember.test";
import MessageContentCallJoinNotice from "#src/components/Message/Content/Call/JoinNotice/Index.vue";
import { useParticipantStore } from "#src/store/message/room/call/participant";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

describe("messageContentCallJoinNotice", () => {
  // The notice names a joiner as the room names them, so it reads the same as their tile in the call
  test("names the joiner by the room display name", async () => {
    expect.hasAssertions();

    const user = createCallRoomMember();
    const participantStore = useParticipantStore();
    const { storeJoinedCallParticipant } = participantStore;
    storeJoinedCallParticipant(v7(), {
      deletedAt: null,
      id: v7(),
      image: user.image,
      isCameraEnabled: false,
      isHandRaised: false,
      isMuted: false,
      name: user.name,
      userId: user.id,
      version: 1,
    });
    const wrapper = await mountSuspendedInHost(MessageContentCallJoinNotice);

    expect(wrapper.text()).toContain("displayName joined the call");
  });
});
