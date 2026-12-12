// @vitest-environment nuxt
import type { RoomInMessage, UpdateRoomInput } from "@esposter/db-schema";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import MessageModelRoomSettingsTypeAttachmentsIndex from "#src/components/Message/Model/Room/Settings/Type/Attachments/Index.vue";
import { createRoom } from "#src/services/message/room/createRoom.test";
import { pushRooms } from "#src/services/message/room/pushRooms.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useAlertStore } from "#src/store/alert";
import { useRoomStore } from "#src/store/message/room/index";
import { MimeCategory } from "@esposter/db-schema";
import { MEBIBYTE, omitUndefined } from "@esposter/shared";
import { TRPCError } from "@trpc/server";
import { flushPromises } from "@vue/test-utils";
import { assert, describe, expect, test } from "vitest";

describe("messageModelRoomSettingsTypeAttachmentsIndex", () => {
  const { trpcMsw } = setupMswTrpc();
  const maxFileSizeBytes = MEBIBYTE;
  const room: RoomInMessage = {
    ...createRoom("name"),
    allowedMimeCategories: [MimeCategory.Audio, MimeCategory.Document, MimeCategory.Image, MimeCategory.Video],
    maxFileSizeBytes,
  };

  // Both fields save through one mutation key, so an overlapping save queues behind the one in flight, and each
  // Rejection alerts
  test("surfaces a rejected save even when the next control saves straight after", async () => {
    expect.hasAssertions();

    const { promise: secondSave, resolve: resolveSecondSave } = Promise.withResolvers<void>();
    let saveCount = 0;
    trpcMsw.room.updateRoom.mutation(() => {
      saveCount += 1;
      if (saveCount === 2) resolveSecondSave();
      // A distinct message per call, so the alert store keeps both instead of refreshing one
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: String(saveCount) });
    });
    const component = await mountSuspendedInHost(MessageModelRoomSettingsTypeAttachmentsIndex, { props: { room } });
    const alertStore = useAlertStore();
    const { alerts } = storeToRefs(alertStore);
    const input = component.get("input");
    await input.setValue(String(maxFileSizeBytes / MEBIBYTE + 1));
    await input.trigger("focusout");
    await component.get(`[role="checkbox"][aria-label="${MimeCategory.Audio}"]`).trigger("click");
    await secondSave;
    await flushPromises();

    expect(alerts.value.map(({ text }) => text)).toStrictEqual(["1", "2"]);
  });

  // The controls are the form's draft and the row is only what is saved, so a rejection unwinds the row and
  // Leaves the entered value standing — the panel is still open beside the alert, and the retry is one blur
  // Away. Converging the controls onto the row would discard what the user typed without ever saying so
  test("keeps the entered value after a rejected save so the next one retries it", async () => {
    expect.hasAssertions();

    const { promise: firstSaveRequested, resolve: signalFirstSave } = Promise.withResolvers<void>();
    const { promise: secondSaveRequested, resolve: signalSecondSave } = Promise.withResolvers<void>();
    let saveCount = 0;
    trpcMsw.room.updateRoom.mutation(() => {
      saveCount += 1;
      if (saveCount === 1) signalFirstSave();
      else signalSecondSave();
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: String(saveCount) });
    });
    // The settings dialog hands down the row out of the store, so the optimistic write and its rollback both
    // Reach the prop — a detached copy would never move under the form at all
    const roomStore = useRoomStore();
    const { rooms } = storeToRefs(roomStore);
    pushRooms({ ...room });
    // Read back by id rather than by position: the list belongs to the nuxt app rather than to this test, so
    // Taking the first room returns whatever an earlier test left there and the assertions below would be
    // Watching a row this test never wrote to
    const storedRoom = rooms.value.find(({ id }) => id === room.id);

    assert.exists(storedRoom);

    const component = await mountSuspendedInHost(MessageModelRoomSettingsTypeAttachmentsIndex, {
      props: { room: storedRoom },
    });
    const enteredMegabytes = String(maxFileSizeBytes / MEBIBYTE + 1);
    const input = component.get("input");
    await input.setValue(enteredMegabytes);
    await input.trigger("focusout");
    await firstSaveRequested;
    await flushPromises();

    expect(storedRoom.maxFileSizeBytes).toBe(maxFileSizeBytes);
    expect(input.element.value).toBe(enteredMegabytes);

    await input.trigger("focusout");
    await secondSaveRequested;
    await flushPromises();

    expect(saveCount).toBe(2);
  });

  test("sends only the field the reader edited, not one another client changed since the panel opened", async () => {
    expect.hasAssertions();

    const { promise: saved, resolve: resolveSaved } = Promise.withResolvers<void>();
    const inputs: UpdateRoomInput[] = [];
    trpcMsw.room.updateRoom.mutation(({ input }) => {
      inputs.push(input);
      resolveSaved();
      return { ...room, ...omitUndefined(input) };
    });
    // The panel is mounted under a parent that owns its room, since a host's props cannot be changed after mounting
    const mountedRoom = ref(room);
    const component = await mountSuspendedInHost(
      defineComponent({ render: () => h(MessageModelRoomSettingsTypeAttachmentsIndex, { room: mountedRoom.value }) }),
    );
    mountedRoom.value = { ...room, allowedMimeCategories: [MimeCategory.Audio] };
    const input = component.get("input");
    await input.setValue(String(maxFileSizeBytes / MEBIBYTE + 1));
    await input.trigger("focusout");
    await saved;
    await flushPromises();

    expect(inputs).toStrictEqual([{ id: room.id, maxFileSizeBytes: maxFileSizeBytes + MEBIBYTE }]);
  });

  test("does not save a max file size the field refuses", async () => {
    expect.hasAssertions();

    const inputs: UpdateRoomInput[] = [];
    trpcMsw.room.updateRoom.mutation(({ input }) => {
      inputs.push(input);
      return { ...room, ...omitUndefined(input) };
    });
    const component = await mountSuspendedInHost(MessageModelRoomSettingsTypeAttachmentsIndex, { props: { room } });
    const input = component.get("input");
    await input.setValue(String(maxFileSizeBytes / MEBIBYTE / 2));
    await input.trigger("focusout");
    await flushPromises();

    expect(inputs).toStrictEqual([]);
  });
});
