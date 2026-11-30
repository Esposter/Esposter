<script setup lang="ts" generic="T extends ClickerListItem">
import type { ClickerListItem } from "#src/models/clicker/ClickerListItem";
import type { UiListItem } from "#src/models/ui/UiListItem";

import { ID_SEPARATOR, omitUndefined } from "@esposter/shared";

interface Props {
  items: T[];
  label: string;
  // Where an item's details open against its row: toward the page's middle from the side the list stands on
  positionArea: string;
}
// The store's and the inventory's rows, as Cookie Clicker's: an item's picture, its name over its price and how many
// Are owned. A row opens its item's details in the one popover the list keeps, hung off the row pressed
defineSlots<{ detail: (props: { item: T }) => VNode }>();
const { items, label } = defineProps<Props>();
// Each row carries its item, so the slots draw from it without finding it again
const listItems = computed(() =>
  items.map<{ item: T } & UiListItem<string>>((item) => ({ hasMarkSlot: true, item, title: item.id, value: item.id })),
);
// One key for a row, read both by its attribute and by the lookup that finds it again
const getRowKey = (value: string) => `${label}${ID_SEPARATOR}${value}`;
// Stable across renders: the list calls it per row as it renders, so a selection re-renders no row
const getRowProps = ({ value }: UiListItem<string>) => ({ "data-item-key": getRowKey(value) });
const anchor = ref<HTMLElement>();
const selectedId = ref("");
// Resolved against the list rather than held on its own, so an item that leaves it — an upgrade just bought, which
// The store stops listing — closes its details instead of rendering them for an id the list no longer has
const { isOpen, item: selectedItem } = useSingletonDialog(selectedId, () =>
  items.find(({ id }) => id === selectedId.value),
);
const open = (id: string) => {
  // A building and an upgrade may share a name, so a row is found by its list as well
  const rowKey = getRowKey(id);
  const row = window.document.querySelector(`[data-item-key="${rowKey}"]`);
  if (!(row instanceof HTMLElement)) return;
  anchor.value = row;
  selectedId.value = id;
};
</script>

<template>
  <UiList :get-row-props :items="listItems" :label select-none @select="open($event)">
    <template #mark="{ item: { item } }">
      <NuxtImg :="omitUndefined({ src: item.image })" size-6 object-contain alt="" />
    </template>
    <template #title="{ item: { item } }">
      <ClickerModelItemListTitle :item />
    </template>
    <template #append="{ item: { item } }">
      <span v-if="item.amount" ui-title>{{ item.amount }}</span>
    </template>
  </UiList>
  <UiPopover v-model:is-open="isOpen" :anchor :label="selectedId" :position-area width="20rem">
    <slot v-if="selectedItem" :item="selectedItem" name="detail" />
  </UiPopover>
</template>
