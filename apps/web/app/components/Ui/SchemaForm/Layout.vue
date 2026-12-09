<script setup lang="ts">
import type { UiSchemaFormRendererProps } from "#src/models/ui/schemaForm/UiSchemaFormRendererProps";
import type { Layout } from "@jsonforms/core";

import { unsetRendererState } from "#src/services/ui/schemaForm/unsetRendererState";
import { omitUndefined } from "@esposter/shared";
import { mapStateToLayoutProps } from "@jsonforms/core";

interface Props extends UiSchemaFormRendererProps<Layout> {}
// oxlint-disable-next-line selector-ban/no-restricted-syntax -- limit: JSON Forms takes all renderer props
const props = withDefaults(defineProps<Props>(), unsetRendererState);
const layout = computed(() => mapStateToLayoutProps(props.form.state, omitUndefined(props)));
const isGroup = computed(() => props.uischema.type === "Group");
const labelId = useId();
</script>

<!-- A layout's elements stacked, framed under their label where the layout is a group, as a nested object is. The
  Form passes no UI schema, so the generated vertical layouts and groups are all it draws -->
<template>
  <div
    :role="isGroup ? 'group' : undefined"
    :aria-labelledby="isGroup && layout.label ? labelId : undefined"
    flex
    flex-col
    gap-4
    :class="{ 'p-3 ui-frame': isGroup }"
  >
    <span v-if="isGroup && layout.label" :id="labelId" text-heading-color>{{ layout.label }}</span>
    <UiSchemaFormDispatch
      v-for="(element, index) of props.uischema.elements"
      :key="index"
      :cells="layout.cells"
      :enabled="layout.enabled"
      :form
      :path="layout.path"
      :renderers="layout.renderers"
      :schema="layout.schema"
      :uischema="element"
    />
  </div>
</template>
