// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import MessageModelMessageInputSlashCommandParameters from "#src/components/Message/Model/Message/Input/SlashCommandParameters/Index.vue";
import { SlashCommandType } from "#src/models/message/slashCommands/SlashCommandType";
import { COMMAND_INPUT_INDEX } from "#src/services/message/slashCommands/constants";
import { SlashCommandDefinitionMap } from "#src/services/message/slashCommands/SlashCommandDefinitionMap";
import { useInputStore } from "#src/store/message/input/index";
import { useSlashCommandStore } from "#src/store/message/input/slashCommand";
import { setRouteId } from "#src/util/router/setRouteId.test";
import { takeOne } from "@esposter/shared";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

describe("messageModelMessageInputSlashCommandParameters", () => {
  const roomId = v7();
  // The Me command's one parameter is required; its chip is the input a test types the value into
  const parameterName = takeOne(SlashCommandDefinitionMap[SlashCommandType.Me].parameters).name;

  // A room's store is keyed by the room in the route, which mounting resets, so the room is set after the mount. The
  // Row is attached to the document, since a keystroke in a detached tree never reaches the window's listeners
  const mountWithPendingCommand = async () => {
    const component = await mountSuspendedInHost(MessageModelMessageInputSlashCommandParameters, {
      attachTo: document.body,
    });
    setRouteId(roomId);
    const slashCommandStore = useSlashCommandStore();
    const { setPendingSlashCommand } = slashCommandStore;
    setPendingSlashCommand(SlashCommandDefinitionMap[SlashCommandType.Me]);
    await flushPromises();
    return component;
  };

  test("backspace in a command name that still has text deletes a character and keeps the command", async () => {
    expect.hasAssertions();

    const component = await mountWithPendingCommand();
    const slashCommandStore = useSlashCommandStore();
    const { focusedIndex, pendingSlashCommand } = storeToRefs(slashCommandStore);
    focusedIndex.value = COMMAND_INPUT_INDEX;
    await flushPromises();
    await component.get('input[aria-label="Command"]').trigger("keydown", { key: "Backspace" });
    await flushPromises();

    expect(pendingSlashCommand.value?.type).toBe(SlashCommandType.Me);
  });

  test("escape pressed outside the row leaves the pending command where it is", async () => {
    expect.hasAssertions();

    await mountWithPendingCommand();
    const slashCommandStore = useSlashCommandStore();
    const { pendingSlashCommand } = storeToRefs(slashCommandStore);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await flushPromises();

    expect(pendingSlashCommand.value?.type).toBe(SlashCommandType.Me);
  });

  test("escape pressed inside the row collapses the command to text", async () => {
    expect.hasAssertions();

    const component = await mountWithPendingCommand();
    const slashCommandStore = useSlashCommandStore();
    const { pendingSlashCommand } = storeToRefs(slashCommandStore);
    await component.get(`input[aria-label="${parameterName}"]`).trigger("keydown", { key: "Escape" });
    await flushPromises();
    const inputStore = useInputStore();
    const { input } = storeToRefs(inputStore);

    expect(pendingSlashCommand.value).toBeUndefined();
    expect(input.value).toBe(`/${SlashCommandType.Me}`);
  });
});
