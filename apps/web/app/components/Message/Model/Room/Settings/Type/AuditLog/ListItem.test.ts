// @vitest-environment nuxt
import type { ModerationLogInRoom } from "#shared/models/db/room/ModerationLogInRoom";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import MessageModelRoomSettingsTypeAuditLogListItem from "#src/components/Message/Model/Room/Settings/Type/AuditLog/ListItem.vue";
import UiItemContent from "#src/components/Ui/ItemContent.vue";
import { UNKNOWN_USER_NAME } from "#src/services/message/constants";
import { AdminActionType } from "@esposter/db-schema";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

describe("messageModelRoomSettingsTypeAuditLogListItem", () => {
  // A deleted account leaves its id empty on its side of the record, which must not read as a blank name
  test("names the unresolved user on both sides of a record whose accounts were deleted", async () => {
    expect.hasAssertions();

    const item: ModerationLogInRoom = {
      actorDisplayName: "",
      actorUserId: null,
      createdAt: new Date(0),
      deletedAt: null,
      durationMs: null,
      id: v7(),
      roomId: v7(),
      targetDisplayName: "",
      targetUserId: null,
      type: AdminActionType.Warn,
      updatedAt: new Date(0),
      version: 0,
    };
    const component = await mountSuspendedInHost(MessageModelRoomSettingsTypeAuditLogListItem, { props: { item } });

    expect(component.findComponent(UiItemContent).props("title")).toBe(
      `${AdminActionType.Warn} — ${UNKNOWN_USER_NAME} acted on ${UNKNOWN_USER_NAME}`,
    );
  });
});
