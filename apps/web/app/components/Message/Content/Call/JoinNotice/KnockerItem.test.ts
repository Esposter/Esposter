// @vitest-environment nuxt
import { createCallRoomMember } from "#src/components/Message/Content/Call/JoinNotice/createCallRoomMember.test";
import MessageContentCallJoinNoticeKnockerItem from "#src/components/Message/Content/Call/JoinNotice/KnockerItem.vue";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

describe("messageContentCallJoinNoticeKnockerItem", () => {
  // A knocker is named as the room names them, as the joiner notice is, rather than by the account name
  test("names the knocker by the room display name", async () => {
    expect.hasAssertions();

    const user = createCallRoomMember();
    const component = await mountSuspended(MessageContentCallJoinNoticeKnockerItem, {
      props: {
        knocker: {
          id: v7(),
          image: user.image,
          isCameraEnabled: false,
          isHandRaised: false,
          isMuted: false,
          name: user.name,
          userId: user.id,
        },
      },
    });

    expect(component.text()).toContain("displayName wants to join");
  });
});
