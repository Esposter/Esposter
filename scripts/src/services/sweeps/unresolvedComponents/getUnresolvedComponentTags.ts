export interface UnresolvedComponentTag {
  line: number;
  tag: string;
}

// The components a template names without importing them: Vue's built-ins and unhead's head components, which no
// Registry lists. Every other tag must be a binding the script declares or a component Nuxt registers under that name
const FRAMEWORK_COMPONENTS = new Set([
  "Base",
  "Body",
  "Head",
  "Html",
  "KeepAlive",
  "Link",
  "Meta",
  "NoScript",
  "Script",
  "Style",
  "Suspense",
  "Teleport",
  "Title",
  "Transition",
  "TransitionGroup",
]);
// The tresjs module registers every @tresjs component under a `Tres` name, which no registry built from the app lists
const TRESJS_COMPONENT_REGEX = /^Tres[A-Z]/u;
const TEMPLATE_REGEX = /(?:^|\n)<template>(?<template>[\s\S]*)<\/template>/u;
const TAG_REGEX = /<(?<tag>[A-Z][\w]*)(?=[\s/>.])/gu;
const IMPORT_DEFAULT_REGEX = /import\s+(?:type\s+)?(?<name>\w+)\s*(?:,|from)/gu;
const IMPORT_NAMED_REGEX = /import\s+(?:type\s+)?(?:\w+\s*,\s*)?\{(?<names>[^}]*)\}\s*from/gu;
const DECLARATION_REGEX = /(?:const|let|var|function|class)\s+(?<name>\w+)/gu;
const SCRIPT_REGEX = /<script[^>]*>(?<script>[\s\S]*?)<\/script>/gu;

const getLine = (text: string, index: number) => text.slice(0, index).split("\n").length;

// The names a single-file component's script binds, which a template may use as a tag
const getScriptBindings = (script: string): Set<string> => {
  const bindings = new Set<string>();
  for (const match of script.matchAll(IMPORT_DEFAULT_REGEX)) bindings.add(match.groups?.name ?? "");
  for (const match of script.matchAll(IMPORT_NAMED_REGEX))
    for (const specifier of (match.groups?.names ?? "").split(","))
      bindings.add(
        specifier
          .trim()
          .split(/\s+as\s+/u)
          .at(-1) ?? "",
      );
  for (const match of script.matchAll(DECLARATION_REGEX)) bindings.add(match.groups?.name ?? "");
  return bindings;
};

// A tag with a dot names its component by the part before the dot, so `<Select.Root>` is `Select`'s
export const getUnresolvedComponentTags = (text: string, registry: ReadonlySet<string>): UnresolvedComponentTag[] => {
  const bindings = new Set(
    Array.from(text.matchAll(SCRIPT_REGEX), (match) => [...getScriptBindings(match.groups?.script ?? "")]).flat(),
  );
  const template = TEMPLATE_REGEX.exec(text);
  const templateBody = template?.groups?.template;
  if (!template || templateBody === undefined) return [];

  const templateStart = (template.index ?? 0) + template[0].indexOf("<template>") + "<template>".length;
  return Array.from(templateBody.matchAll(TAG_REGEX), (match) => ({
    line: getLine(text, templateStart + (match.index ?? 0)),
    tag: match.groups?.tag ?? "",
  })).filter(
    ({ tag }) =>
      !registry.has(tag) && !bindings.has(tag) && !FRAMEWORK_COMPONENTS.has(tag) && !TRESJS_COMPONENT_REGEX.test(tag),
  );
};
