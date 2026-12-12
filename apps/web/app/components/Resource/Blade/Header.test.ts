// @vitest-environment nuxt
import { createResourceListItem } from "#shared/services/resource/list/createResourceListItem.test";
import { ResourceDefinitionMap } from "#shared/services/resource/ResourceDefinitionMap";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceBladeHeader from "#src/components/Resource/Blade/Header.vue";
import { useCommandStore } from "#src/store/ui/command";
import { ResourceType } from "@esposter/db-schema";
import { noop } from "@esposter/shared";
import { describe, expect, test } from "vitest";

describe("resourceBladeHeader", () => {
  // Every type's blade shares this header, so Ask Claude is offered in every type's editor, in the toolbar and the
  // Palette
  test.each(Object.values(ResourceType))("offers Ask Claude in the %s blade header and palette", async (type) => {
    expect.hasAssertions();

    const group = ResourceDefinitionMap[type].title;
    const component = await mountSuspendedInHost(ResourceBladeHeader, {
      props: { isPending: false, read: noop, resource: createResourceListItem({ resourceType: type }) },
    });

    expect(component.find('[aria-label="Ask Claude"]').exists()).toBe(true);

    // The palette keeps the commands of every header mounted before this one, so this type's group is what is read
    const commandStore = useCommandStore();
    const { commands } = storeToRefs(commandStore);

    expect(
      commands.value
        .filter((command) => command.id === "ask-claude" && command.group === group)
        .map(({ title }) => title),
    ).toStrictEqual(["Ask Claude"]);
  });
});
