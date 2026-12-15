<script setup lang="ts" generic="T extends number | string">
import type { UiMenuItem } from "#src/models/ui/UiMenuItem";
import type { UiToggleGroupVariant } from "#src/models/ui/UiToggleGroupVariant";
import type { VNodeProps } from "vue";

import { UiButtonVariant } from "#src/models/ui/UiButtonVariant";
import { getCheckedAttributes } from "#src/services/ui/getCheckedAttributes";
import { Radio } from "@vuetify/v0";
import { mergeProps } from "vue";

interface Props {
  isDisabled?: true | undefined;
  // Each choice shows its mark alone, its title its accessible name and its tooltip at once, as an icon button's
  // Label is: a rail of emoji categories
  isIconOnly?: true | undefined;
  // Stacked down rather than along, which the arrows walk the same way
  isVertical?: true | undefined;
  items: UiMenuItem<T>[];
  // The group's accessible name: what its buttons choose between
  label: string;
  // The look a toggle group that heads a view takes. Unset, the group is the segmented control every other one is
  variant?: UiToggleGroupVariant | undefined;
}
// One of a few ways to do the same thing, as a segmented control: quiet segments on a field's track, the chosen one
// Filled. A radio group, so it is one stop in the tab order and the arrows move the choice along it. A choice is any
// Value a store keeps, a number as well as a string, and a mark no icon names, such as a clicker's own drawn picture,
// Fills the mark's slot. What a call site passes goes to the group's own element, since the renderless primitive around
// It renders no element of its own to take it
defineOptions({ inheritAttrs: false });
defineSlots<{ mark?: (props: { item: UiMenuItem<T> }) => VNode }>();
const modelValue = defineModel<T>({ required: true });
defineProps<Props>();
const id = useId();
</script>

<template>
  <Radio.Group
    #default="{ attrs }"
    :model-value
    :label
    :disabled="isDisabled"
    mandatory
    renderless
    @update:model-value="(newModelValue) => {
      if (newModelValue !== undefined) modelValue = newModelValue;
    }"
  >
    <div
      :="mergeProps(attrs, $attrs as VNodeProps)"
      :class="[
        isVertical ? 'inline-flex flex-col' : 'inline-flex',
        variant ? 'ui-bar' : 'ui-field',
        { 'op-disabled': isDisabled },
      ]"
    >
      <Radio.Root
        v-for="(item, index) of items"
        #default="{ attrs: itemAttrs }"
        :key="item.value"
        :aria-describedby="item.description ? `${id}-${index}` : undefined"
        :disabled="item.isDisabled"
        :value="item.value"
        renderless
      >
        <UiTooltip #default="{ activatorProps }" :is-disabled="!isIconOnly" :label="item.title">
          <button
            :="
              mergeProps(
                itemAttrs,
                getCheckedAttributes(item.value === modelValue),
                isIconOnly ? { ...activatorProps, 'aria-label': item.title } : {},
              )
            "
            type="button"
            :class="[{ 'px-0': isIconOnly }, variant ? 'ui-tab' : 'ui-button']"
            :data-variant="variant ?? UiButtonVariant.Quiet"
          >
            <slot name="mark" :item>
              <UiIcon v-if="item.meaning" :meaning="item.meaning" />
              <span v-else-if="item.icon" :class="item.icon" aria-hidden="true" size-6 />
            </slot>
            <template v-if="!isIconOnly">{{ item.title }}</template>
            <span v-if="item.description" :id="`${id}-${index}`" hidden>{{ item.description }}</span>
          </button>
        </UiTooltip>
      </Radio.Root>
    </div>
  </Radio.Group>
</template>
