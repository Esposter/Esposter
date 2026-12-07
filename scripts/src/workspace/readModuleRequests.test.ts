import { readVueSegments } from "#src/services/shared/readVueSegments";
import { parseSync } from "oxc-parser";
import { describe } from "vitest";

// The module requests a source makes at runtime, read from its parse: every import and re-export except a
// Statement-level `import type` or `export type`, which the type stripper erases, and every dynamic import of a
// String literal. An inline `type` specifier stays, since its statement still loads the module. A dynamic import
// Of a computed name has no literal. A Vue component is read through its `<script>` blocks, which hold its code
export const readModuleRequests = (path: string, text: string): string[] => {
  const isComponent = path.endsWith(".vue");
  const codes = isComponent
    ? readVueSegments(text).flatMap(({ isScript, text: body }) => (isScript ? [body] : []))
    : [text];
  return codes.flatMap((code) => {
    const { module } = parseSync(isComponent ? `${path}.ts` : path, code);
    const isTypeStatement = ({ end, start }: { end: number; start: number }) =>
      /^(?:import|export)\s+type\b/u.test(code.slice(start, end));
    return [
      ...module.staticImports
        .filter((statement) => !isTypeStatement(statement))
        .map(({ moduleRequest }) => moduleRequest.value),
      ...module.staticExports
        .filter((statement) => !isTypeStatement(statement))
        .flatMap(({ entries }) => entries.flatMap(({ moduleRequest }) => moduleRequest?.value ?? [])),
      ...module.dynamicImports.flatMap(({ moduleRequest }) => {
        const literal = /^["'](?<value>[^"']*)["']$/u.exec(code.slice(moduleRequest.start, moduleRequest.end));
        return literal?.groups?.value ?? [];
      }),
    ];
  });
};

describe.todo("readModuleRequests");
