<script setup lang="ts">
import type { UiTreeItem } from "#src/models/ui/UiTreeItem";

import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { Treeview } from "@vuetify/v0";

interface Props {
  item: UiTreeItem;
}
// One item of a tree, open from the start with its children beneath it
// Its row indents one more step at each depth it sits at
defineProps<Props>();
</script>

<template>
  <Treeview.Item
    #default="{ depth, isSelected }"
    :data-item-id="item.id"
    :data-item-title="item.title"
    :value="item.id"
  >
    <UiTreeOpener />
    <Treeview.Activator #default="{ attrs }" renderless>
      <button
        :="attrs"
        type="button"
        ui-item
        flex-1
        min-w-0
        :style="{ paddingInlineStart: `calc(var(--ui-step) * ${depth + 2})` }"
      >
        <Treeview.Cue #default="{ attrs: cueAttrs }" renderless>
          <UiDisclosureIcon :="cueAttrs" />
        </Treeview.Cue>
        <UiItemContent is-markless flex-1 :title="item.title" />
        <UiIcon v-if="isSelected" :meaning="UiIconMeaning.Selected" text-accent />
      </button>
    </Treeview.Activator>
    <Treeview.Content>
      <Treeview.Group>
        <UiTreeItem v-for="child of item.children" :key="child.id" :item="child" />
      </Treeview.Group>
    </Treeview.Content>
  </Treeview.Item>
</template>
