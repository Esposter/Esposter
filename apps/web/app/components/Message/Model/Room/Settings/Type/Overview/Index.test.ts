// @vitest-environment nuxt
import type { UpdateRoomInput } from "@esposter/db-schema";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import MessageModelRoomSettingsTypeOverviewIndex from "#src/components/Message/Model/Room/Settings/Type/Overview/Index.vue";
import MessageModelRoomSettingsTypeOverviewSlowmodeField from "#src/components/Message/Model/Room/Settings/Type/Overview/SlowmodeField.vue";
import MessageModelRoomSettingsTypeOverviewTopicField from "#src/components/Message/Model/Room/Settings/Type/Overview/TopicField.vue";
import { createRoom } from "#src/services/message/room/createRoom.test";
import { pushRooms } from "#src/services/message/room/pushRooms.test";
import { TEST_TRPC_ERROR } from "#src/services/trpc/constants.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useRoomStore } from "#src/store/message/room/index";
import { omitUndefined } from "@esposter/shared";
import { flushPromises } from "@vue/test-utils";
import { assert, describe, expect, test } from "vitest";

describe("messageModelRoomSettingsTypeOverviewIndex", () => {
  const { trpcMsw } = setupMswTrpc();
  const room = createRoom("name");
  // The panel is mounted under a parent that owns its room, so a change to the room reaches it as the parent's
  // Re-render
  const mountWithParentRoom = async () => {
    const mountedRoom = ref(room);
    const component = await mountSuspendedInHost(
      defineComponent({ render: () => h(MessageModelRoomSettingsTypeOverviewIndex, { room: mountedRoom.value }) }),
    );
    return { component, mountedRoom };
  };

  // Another admin's topic change reaches a panel the reader has not touched, so the field shows it rather than the
  // Topic the panel was opened on
  test("shows a topic another client changed while the reader has not edited it", async () => {
    expect.hasAssertions();

    trpcMsw.room.category.readRoomCategories.query(() => []);
    const { component, mountedRoom } = await mountWithParentRoom();
    mountedRoom.value = { ...room, topic: "a" };
    await flushPromises();

    expect(component.findComponent(MessageModelRoomSettingsTypeOverviewTopicField).get("input").element.value).toBe(
      "a",
    );
  });

  // A failed read of the categories leaves the field offering only none, which reads as an uncategorized room.
  // So the panel says the categories did not load rather than showing that
  test("says so when the room categories could not be read", async () => {
    expect.hasAssertions();

    trpcMsw.room.category.readRoomCategories.query(() => {
      throw TEST_TRPC_ERROR;
    });
    const component = await mountSuspendedInHost(MessageModelRoomSettingsTypeOverviewIndex, { props: { room } });
    await flushPromises();

    expect(component.text()).toMatchInlineSnapshot(
      `"Something went wrongThe room categories could not be loaded.Try againCategory None (uncategorized) Assign this room to a category to group it in the sidebar.Topic Visible below the room name. Use /topic to update from chat.0 / 500Slowmode Seconds between messages. Leave empty to disable.Read-onlyOnly members with Manage Messages permission can post."`,
    );
  });

  // A save writes the field the reader edited and no other. The topic another admin set since the panel opened is
  // Not written back with the topic the panel was opened on, which would revert their change
  test("sends only the field the reader edited, not one another client changed since the panel opened", async () => {
    expect.hasAssertions();

    const { promise: saved, resolve: resolveSaved } = Promise.withResolvers<void>();
    const inputs: UpdateRoomInput[] = [];
    trpcMsw.room.category.readRoomCategories.query(() => []);
    trpcMsw.room.updateRoom.mutation(({ input }) => {
      inputs.push(input);
      resolveSaved();
      return { ...room, ...omitUndefined(input) };
    });
    const { component, mountedRoom } = await mountWithParentRoom();
    mountedRoom.value = { ...room, topic: "a" };
    await flushPromises();
    const slowmodeInput = component.findComponent(MessageModelRoomSettingsTypeOverviewSlowmodeField).get("input");
    await slowmodeInput.setValue("1");
    await slowmodeInput.trigger("focusout");
    await saved;
    await flushPromises();

    expect(inputs).toStrictEqual([
      { id: room.id, slowmodeMs: Temporal.Duration.from({ seconds: 1 }).total("milliseconds") },
    ]);
  });

  // The server trims the topic it stores, and its copy of the row reaches the store through the room subscription
  // Before the save answers. Settling against that copy must clear the edit, or the next blur writes the same topic
  // Again
  test("writes a topic once when the server trims it to the value already stored", async () => {
    expect.hasAssertions();

    const { promise: saved, resolve: resolveSaved } = Promise.withResolvers<void>();
    const inputs: UpdateRoomInput[] = [];
    const roomStore = useRoomStore();
    const { rooms } = storeToRefs(roomStore);
    trpcMsw.room.category.readRoomCategories.query(() => []);
    trpcMsw.room.updateRoom.mutation(({ input }) => {
      inputs.push(input);
      resolveSaved();
      return { ...room, ...omitUndefined(input), topic: "a", version: 1 };
    });
    pushRooms({ ...room });
    // Read back by id, since the list belongs to the app rather than to this test
    const storedRoom = rooms.value.find(({ id }) => id === room.id);

    assert.exists(storedRoom);

    // The dialog hands the panel the room the store holds at each render, so a saved topic reaches the panel's prop
    const component = await mountSuspendedInHost(
      defineComponent({
        render: () =>
          h(MessageModelRoomSettingsTypeOverviewIndex, {
            room: rooms.value.find(({ id }) => id === room.id) ?? storedRoom,
          }),
      }),
    );
    const topicInput = component.findComponent(MessageModelRoomSettingsTypeOverviewTopicField).get("input");
    await topicInput.setValue("a ");
    await topicInput.trigger("focusout");
    await saved;
    await flushPromises();
    await topicInput.trigger("focusout");
    await flushPromises();

    expect(inputs).toStrictEqual([{ id: room.id, topic: "a" }]);
  });
});
