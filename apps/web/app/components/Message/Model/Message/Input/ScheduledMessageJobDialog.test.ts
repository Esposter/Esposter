// @vitest-environment nuxt
import type { ScheduledRoomMessage } from "@esposter/db-schema";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import MessageModelMessageInputScheduledMessageJobDialog from "#src/components/Message/Model/Message/Input/ScheduledMessageJobDialog.vue";
import { createRoom } from "#src/services/message/room/createRoom.test";
import { TEST_TRPC_ERROR } from "#src/services/trpc/constants.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useScheduledMessageJobDialogStore } from "#src/store/message/input/scheduledMessageJobDialog";
import { setRouteId } from "#src/util/router/setRouteId.test";
import { ScheduledMessageJobType } from "@esposter/db-schema";
import { waitForSynchronizedFunctions } from "@esposter/shared";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { assert, describe, expect, test } from "vitest";

describe("messageModelMessageInputScheduledMessageJobDialog", () => {
  const { trpcMsw } = setupMswTrpc();
  const room = createRoom("name");
  const text = "a";
  const scheduleLabel = "Schedule Message";

  // Opens the dialog on the route's room with the text typed in, and confirms it
  const scheduleText = async () => {
    const scheduledMessageJobDialogStore = useScheduledMessageJobDialogStore();
    const { open } = scheduledMessageJobDialogStore;
    open(ScheduledMessageJobType.ScheduledMessage);
    const component = await mountSuspendedInHost(MessageModelMessageInputScheduledMessageJobDialog, {
      attachTo: document.body,
    });
    setRouteId(room.id);
    await flushPromises();
    await component.get("textarea").setValue(text);
    const confirmButton = component.findAll("button").find((button) => button.text() === scheduleLabel);
    assert.exists(confirmButton);
    confirmButton.element.click();
    await flushPromises();
    return component;
  };

  // The dialog stays open on the text it was sent with when the server refuses the schedule, so the text is there to
  // Send again. The room is the route's, and the refusal is awaited through the write before the dialog is read
  test("a refused schedule leaves the dialog open with its text", async () => {
    expect.hasAssertions();

    let sendCount = 0;
    trpcMsw.message.scheduledMessage.createScheduledMessage.mutation(() => {
      sendCount += 1;
      throw TEST_TRPC_ERROR;
    });
    const scheduledMessageJobDialogStore = useScheduledMessageJobDialogStore();
    const { isOpen } = storeToRefs(scheduledMessageJobDialogStore);
    const component = await scheduleText();
    await waitForSynchronizedFunctions();

    expect(sendCount).toBe(1);
    expect(isOpen.value).toBe(true);
    expect(component.get("textarea").element.value).toBe(text);
  });

  // The schedule the server keeps empties the text it was sent with. Text the reader typed while the server had it is
  // The next schedule's, so it stays in the dialog when it is opened again
  test("a kept schedule keeps the text typed while the server had it", async () => {
    expect.hasAssertions();

    const { promise: keptSchedulePromise, resolve: keepSchedule } = Promise.withResolvers<ScheduledRoomMessage>();
    const keptSchedule: ScheduledRoomMessage = {
      deletedAt: null,
      id: v7(),
      message: text,
      replyToId: null,
      runAt: new Date(0),
      userId: v7(),
      version: 0,
    };
    trpcMsw.message.scheduledMessage.createScheduledMessage.mutation(() => keptSchedulePromise);
    const scheduledMessageJobDialogStore = useScheduledMessageJobDialogStore();
    const { open } = scheduledMessageJobDialogStore;
    const component = await scheduleText();
    await component.get("textarea").setValue("ab");
    keepSchedule(keptSchedule);
    await flushPromises();
    await waitForSynchronizedFunctions();
    open(ScheduledMessageJobType.ScheduledMessage);
    await flushPromises();

    expect(component.get("textarea").element.value).toBe("ab");
  });
});
