<script setup lang="ts" generic="T">
import type { UiSchemaFormBinding } from "#src/models/ui/schemaForm/UiSchemaFormBinding";
import type { UiSchemaFormConfiguration } from "#src/models/ui/schemaForm/UiSchemaFormConfiguration";
import type { UiSchemaFormTrailingAction } from "#src/models/ui/schemaForm/UiSchemaFormTrailingAction";
import type { CoreActions, Dispatch, JsonFormsCore, JsonFormsSubStates, JsonSchema } from "@jsonforms/core";
import type { z } from "zod";

import { zodToJsonSchema } from "#src/services/jsonSchema/zodToJsonSchema";
import { SchemaFormRenderers } from "#src/services/ui/schemaForm/SchemaFormRenderers";
import { checkIsDeepEqual } from "@esposter/shared";
import { Actions, configReducer, coreReducer, Generate, i18nReducer } from "@jsonforms/core";

interface Props {
  // What only the dialog knows, whose keys a field names for the items it chooses among: a sheet's columns
  context?: object | undefined;
  // The form's Zod schema, which lays the form out through its JSON Schema and validates the whole value on every
  // Change; each issue is shown on the field at its path
  schema: z.ZodType;
  // An icon button a text field draws inside its box, by the field's path, such as a seed's random pick
  trailingActions?: Record<string, UiSchemaFormTrailingAction> | undefined;
}
// A form generated from a schema: JSON Forms' core lays it out and keeps every nested value in step, every component
// Drawing it is the library's own, and the Zod schema the form came from is what validates it, so JSON Forms' own
// Validation is off
const modelValue = defineModel<T>({ required: true });
const { context = {}, schema, trailingActions = {} } = defineProps<Props>();
const uiSchemaFormConfiguration = computed<UiSchemaFormConfiguration>(() => {
  const pathIssueMap = new Map<string, string>();
  const result = schema.safeParse(modelValue.value);
  if (!result.success)
    for (const { message, path } of result.error.issues) {
      const key = path.join(".");
      if (!pathIssueMap.has(key)) pathIssueMap.set(key, message);
    }
  return { context, pathIssueMap };
});
// Zod types what it generates as draft 2020-12 JSON Schema, and JSON Forms types what it reads as draft 7; the keywords
// A form schema holds — types, properties, required, enum, const, oneOf, items, titles — mean the same in both
const jsonFormsSchema = computed(() => zodToJsonSchema(schema) as JsonSchema);
const uischema = computed(() => Generate.uiSchema(jsonFormsSchema.value, undefined, undefined, jsonFormsSchema.value));
const options = { validationMode: "NoValidation" } as const;
// What the renderers read through the form. Shallow, because its reducers return a new core for every change, so the
// Property being replaced is the only change to track, and the renderers inside are never proxied
const jsonforms = shallowReactive<{ core: JsonFormsCore } & JsonFormsSubStates>({
  cells: [],
  config: configReducer(undefined, Actions.setConfig(uiSchemaFormConfiguration.value)),
  core: coreReducer(undefined, Actions.init(modelValue.value, jsonFormsSchema.value, uischema.value, options)),
  i18n: i18nReducer(undefined, Actions.updateI18n(undefined, undefined, undefined)),
  renderers: SchemaFormRenderers,
  uischemas: [],
});
// A field's change runs through the core, and the value it leaves is written back unless it is the one already held
const dispatch: Dispatch<CoreActions> = (action) => {
  jsonforms.core = coreReducer(jsonforms.core, action);
  if (!checkIsDeepEqual(jsonforms.core.data, modelValue.value)) modelValue.value = jsonforms.core.data;
  return action;
};
const form: UiSchemaFormBinding = { dispatch, state: { jsonforms }, trailingActions };

watch([modelValue, jsonFormsSchema, uischema], ([newModelValue, newJsonFormsSchema, newUischema]) => {
  dispatch(Actions.updateCore(newModelValue, newJsonFormsSchema, newUischema, options));
});
watch(uiSchemaFormConfiguration, (newUiSchemaFormConfiguration) => {
  jsonforms.config = configReducer(undefined, Actions.setConfig(newUiSchemaFormConfiguration));
});
</script>

<template>
  <UiSchemaFormDispatch :form :schema="jsonforms.core.schema" :uischema="jsonforms.core.uischema" path="" />
</template>
