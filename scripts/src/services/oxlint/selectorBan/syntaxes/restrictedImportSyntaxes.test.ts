import { setupSelectorBanSuite } from "#src/services/oxlint/selectorBan/setupSelectorBanSuite.test";
import { RESTRICTED_IMPORT_SYNTAXES } from "#src/services/oxlint/selectorBan/syntaxes/restrictedImportSyntaxes";
import { describe } from "vitest";

describe("restrictedImportSyntaxes", () => {
  setupSelectorBanSuite({
    entries: RESTRICTED_IMPORT_SYNTAXES.bans,
    fixtures: [
      {
        filePath: "zodNamespace.ts",
        name: "zodNamespace",
        source: `import { z } from "zod";\nz.string();`,
        violations: 0,
      },
      {
        filePath: "zodNamedImport.ts",
        name: "zodNamedImport",
        source: `import { z, ZodError } from "zod";\nz.string();\nZodError.name;`,
        violations: 1,
      },
      {
        filePath: "zodAliasedImport.ts",
        name: "zodAliasedImport",
        source: `import { z as zod } from "zod";\nzod.string();`,
        violations: 1,
      },
      {
        filePath: "zodNamedTypeImport.test.ts",
        name: "zodNamedTypeImport",
        source: `import type { ZodType } from "zod";\nexport const a: ZodType = b;`,
        violations: 1,
      },
      {
        filePath: "prosemirror.ts",
        name: "prosemirror",
        source: `import { Plugin } from "prosemirror-state";\nexport const a = new Plugin({});`,
        violations: 1,
      },
      {
        filePath: "tiptapProsemirror.ts",
        name: "tiptapProsemirror",
        source: `import { Plugin } from "@tiptap/pm/state";\nexport const a = new Plugin({});`,
        violations: 0,
      },
      {
        filePath: "pulumiNamedImport.ts",
        name: "pulumiNamedImport",
        source: `import { interpolate } from "@pulumi/pulumi";\nexport const a = interpolate\`\`;`,
        violations: 1,
      },
      {
        filePath: "pulumiNamespaceImport.ts",
        name: "pulumiNamespaceImport",
        source: `import type * as pulumi from "@pulumi/pulumi";\nexport const a: pulumi.Output<string> = b;`,
        violations: 0,
      },
    ],
  });
});
