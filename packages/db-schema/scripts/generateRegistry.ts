import formatterConfiguration from "@esposter/configuration/oxfmt";
import { glob, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { format } from "oxfmt";

interface RegistryEntry {
  exportNames: string[];
  specifier: string;
  tombstoneExportNames: string[];
}
// Writes the two registries drizzle reads — every table and every relation part — from
// The folders that declare them, so a declaration is registered by existing and no list is kept by hand
const sourceDirectory = join(import.meta.dirname, "..", "src");
const generatedDirectory = join(sourceDirectory, "generated");
const TOMBSTONE_INDEX_CALL_REGEX = /\bcreateTombstoneIndex\(/u;
// A string or a template is kept whole, so a `//` inside one is not read as a comment, and each comment is dropped
const COMMENT_OR_STRING_REGEX =
  /(?:"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|\/\*[\s\S]*?\*\/|\/\/.*/gu;
// A commented-out call is no call, so the test reads a chunk with its comments dropped
const stripComments = (text: string): string =>
  text.replaceAll(COMMENT_OR_STRING_REGEX, (token) => (token.startsWith("/") ? "" : token));
// Written above the overlay's tombstone list, which is read off the createTombstoneIndex calls in schema/
const TOMBSTONE_LIST_COMMENT = `// The D1 tables whose soft deletes the overlay reads back as tombstones, so the nightly purge removes their tombstones.
// A table under schema/ joins the list by calling createTombstoneIndex in its definition, the index the purge reads.
// An object's table calls it too, but its alarm purges it inside the object, and this purge reads D1 alone, so it is
// Not listed. A D1 table's deletedAt column comes from the metadata, so that column alone cannot tell them apart.
// The recycle bin's table is soft-deleted too, but its own purge destroys it on its own retention, so it is not listed.
// The registry test fails when a server statement soft-deletes a table this list does not name.`;

const sortNames = (names: string[]) => names.toSorted((firstName, secondName) => firstName.localeCompare(secondName));

const readEntries = async (pattern: string, declarationRegex: RegExp): Promise<RegistryEntry[]> => {
  const entries: RegistryEntry[] = [];
  for await (const fileName of glob(pattern, { cwd: sourceDirectory })) {
    const text = await readFile(join(sourceDirectory, fileName), "utf8");
    // Each top-level export opens a chunk that runs to the next one, so a call inside a chunk is its declaration's own
    const declarations = text.split(/^(?=export )/mu).flatMap((chunk) => {
      const exportName = chunk.match(declarationRegex)?.groups?.exportName;
      const isTombstoned = TOMBSTONE_INDEX_CALL_REGEX.test(stripComments(chunk));
      return exportName === undefined ? [] : [{ exportName, isTombstoned }];
    });
    if (declarations.length > 0)
      entries.push({
        exportNames: sortNames(declarations.map(({ exportName }) => exportName)),
        specifier: `#src/${fileName.replaceAll("\\", "/").replace(/\.ts$/u, "")}`,
        tombstoneExportNames: declarations
          .filter(({ isTombstoned }) => isTombstoned)
          .map(({ exportName }) => exportName),
      });
  }
  return entries.toSorted((firstEntry, secondEntry) => firstEntry.specifier.localeCompare(secondEntry.specifier));
};

const getImports = (entries: RegistryEntry[]) =>
  entries.map(({ exportNames, specifier }) => `import { ${exportNames.join(", ")} } from "${specifier}";`).join("\n");

const getNames = (entries: RegistryEntry[]) => sortNames(entries.flatMap(({ exportNames }) => exportNames));

const getTombstoneNames = (entries: RegistryEntry[]) =>
  sortNames(entries.flatMap(({ tombstoneExportNames }) => tombstoneExportNames));

const getMembers = (names: string[]) => names.map((name) => `  ${name},`).join("\n");

const schemaEntries = await readEntries("schema/**/*.ts", /^export const (?<exportName>\w+) = sqliteTable\(/u);
const relationEntries = await readEntries(
  "relations/**/*.ts",
  /^export const (?<exportName>\w+) = defineRelationsPart\(/u,
);
const schemaPath = join(generatedDirectory, "schema.ts");
const relationsPath = join(generatedDirectory, "relations.ts");
// Written as the formatter writes it, through its API: a file under `generated/` is one its command line ignores
const writeFormatted = async (path: string, source: string): Promise<void> => {
  const { code } = await format(path, source, formatterConfiguration);
  await writeFile(path, code);
};

await rm(generatedDirectory, { force: true, recursive: true });
await mkdir(generatedDirectory, { recursive: true });
await writeFormatted(
  schemaPath,
  `${getImports(schemaEntries)}

export const schema = {
${getMembers(getNames(schemaEntries))}
};
${TOMBSTONE_LIST_COMMENT}
export const OVERLAY_TOMBSTONE_TABLES = [
${getMembers(getTombstoneNames(schemaEntries))}
] as const;
`,
);
await writeFormatted(
  relationsPath,
  `${getImports(relationEntries)}\n\nexport const relations = {\n${getNames(relationEntries)
    .map((name) => `  ...${name},`)
    .join("\n")}\n};\n`,
);
