// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import MessageDraftsAndSentScheduleDialog from "#src/components/Message/DraftsAndSent/ScheduleDialog.vue";
import { createRoom } from "#src/services/message/room/createRoom.test";
import { TEST_TRPC_ERROR } from "#src/services/trpc/constants.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useDraftsAndSentScheduleDialogStore } from "#src/store/message/draftsAndSent/scheduleDialog";
import { useInputStore } from "#src/store/message/input/index";
import { waitForSynchronizedFunctions } from "@esposter/shared";
import { flushPromises } from "@vue/test-utils";
import { assert, describe, expect, test } from "vitest";

describe("messageDraftsAndSentScheduleDialog", () => {
  const { trpcMsw } = setupMswTrpc();
  const room = createRoom("name");
  const content = "a";
  const composerTarget = { roomId: room.id, threadRootId: 0 };

  // The dialog stays open on the draft it was sent with when the server refuses the schedule, so the message and its
  // Time are there to send again, and the composer keeps the message it was scheduled from. The dialog is opened
  // Through its store the way a drafts row opens it, and the refusal is awaited through the write before the state
  // Is read
  test("a refused schedule leaves the dialog open with its draft", async () => {
    expect.hasAssertions();

    trpcMsw.message.scheduledMessage.createScheduledMessage.mutation(() => {
      throw TEST_TRPC_ERROR;
    });
    const inputStore = useInputStore();
    const { getComposerInput, setDraft } = inputStore;
    const { drafts } = storeToRefs(inputStore);
    const draftsAndSentScheduleDialogStore = useDraftsAndSentScheduleDialogStore();
    const { isOpen, target } = storeToRefs(draftsAndSentScheduleDialogStore);
    const { open } = draftsAndSentScheduleDialogStore;
    setDraft(room.id, content);
    const component = await mountSuspendedInHost(MessageDraftsAndSentScheduleDialog, { attachTo: document.body });
    open({ content, ...composerTarget });
    await flushPromises();
    const confirmButton = component.findAll("button").find((button) => button.text() === "Schedule Message");
    assert.exists(confirmButton);
    confirmButton.element.click();
    await flushPromises();
    await waitForSynchronizedFunctions();

    expect(isOpen.value).toBe(true);
    expect(target.value).toStrictEqual({ content, ...composerTarget });
    expect(getComposerInput(composerTarget)).toBe(content);
    expect(drafts.value.get(room.id)?.content).toBe(content);
  });
});
