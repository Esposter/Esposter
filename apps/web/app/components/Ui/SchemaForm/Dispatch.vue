<script setup lang="ts">
import type { UiSchemaFormRendererProps } from "#src/models/ui/schemaForm/UiSchemaFormRendererProps";
import type { UISchemaElement } from "@jsonforms/core";

import { unsetRendererState } from "#src/services/ui/schemaForm/unsetRendererState";
import { omitUndefined } from "@esposter/shared";
import { mapStateToJsonFormsRendererProps, NOT_APPLICABLE } from "@jsonforms/core";

interface Props extends UiSchemaFormRendererProps<UISchemaElement> {}
// oxlint-disable-next-line selector-ban/no-restricted-syntax -- limit: JSON Forms takes all renderer props
const props = withDefaults(defineProps<Props>(), unsetRendererState);
const rawProps = computed(() => mapStateToJsonFormsRendererProps(props.form.state, omitUndefined(props)));
// The renderer whose tester ranks this node highest draws it, and a node no renderer ranks draws nothing
const component = computed(() => {
  const { config, renderers = [], rootSchema } = rawProps.value;
  let rankedComponent: Component | undefined;
  let highestRank = NOT_APPLICABLE;
  for (const { renderer: rendererComponent, tester } of renderers) {
    const rank = tester(props.uischema, props.schema, { config, rootSchema });
    if (rank <= highestRank) continue;
    highestRank = rank;
    rankedComponent = rendererComponent;
  }
  return rankedComponent;
});
// The props a renderer takes, which leave out the root schema: a renderer's root element would print it as an attribute
const renderer = computed(() => {
  const { rootSchema: _rootSchema, ...rest } = rawProps.value;
  return rest;
});
</script>

<!-- One node of a schema form, drawn by whichever renderer ranks it highest -->
<template>
  <component :is="component" v-if="component" :="renderer" :form />
</template>
