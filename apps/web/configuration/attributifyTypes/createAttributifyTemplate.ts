import type { UnoGenerator } from "unocss";

import { createTokenIndex } from "#configuration/attributifyTypes/createTokenIndex";
import { getAttributifyDeclaration } from "#configuration/attributifyTypes/getAttributifyDeclaration";
import { getAttributifyNames } from "#configuration/attributifyTypes/getAttributifyNames";
import { readContents } from "#configuration/attributifyTypes/readContents";
import { glob } from "node:fs/promises";
import { isAbsolute, relative, resolve, sep } from "node:path";

// The declaration over every template under a directory, kept incremental because `nuxt dev` regenerates every
// Template on each edit: the first read scans the directory, a later one reads only the files the watcher reported, and
// The declaration is generated again only when a token enters or leaves the set
export const createAttributifyTemplate = (directory: string, generatorPromise: Promise<UnoGenerator>) => {
  const sourceDirectory = resolve(directory);
  const tokenIndex = createTokenIndex();
  const dirtyPaths = new Set<string>();
  let isScanNeeded = true;
  let isGenerationNeeded = true;
  let contents = "";
  return {
    getContents: async () => {
      const generator = await generatorPromise;
      if (isScanNeeded) {
        isScanNeeded = false;
        const [scanOutcome] = await Promise.allSettled([Array.fromAsync(glob("**/*.vue", { cwd: sourceDirectory }))]);
        // A scan cut short leaves the files it never reached unindexed, so the next call scans again
        if (scanOutcome.status === "rejected") {
          isScanNeeded = true;
          throw scanOutcome.reason;
        }
        for (const path of scanOutcome.value) dirtyPaths.add(resolve(sourceDirectory, path));
        // A file the scan no longer finds is read as empty, which takes its tokens out
        for (const path of tokenIndex.getPaths()) dirtyPaths.add(path);
      }
      // The reported paths are taken before the reads, so an edit reported during a read queues its file again
      const paths = [...dirtyPaths];
      dirtyPaths.clear();
      const [outcome] = await Promise.allSettled([
        Promise.all(
          paths.map(async (path) => {
            const tokens = new Set<string>();
            const text = await readContents(path);
            await generator.applyExtractors(text, relative(sourceDirectory, path), tokens);
            return { path, tokens };
          }),
        ),
      ]);
      // A failed read indexes none of the batch, so every path is queued again for the next call to read
      if (outcome.status === "rejected") {
        for (const path of paths) dirtyPaths.add(path);
        throw outcome.reason;
      }
      const updates = outcome.value;
      const changes = updates.map(({ path, tokens }) => tokenIndex.update(path, tokens));
      if (changes.includes(true)) isGenerationNeeded = true;
      // A failed generation keeps the flag set, so the next call generates again from the index it already holds
      if (isGenerationNeeded) {
        contents = getAttributifyDeclaration(await getAttributifyNames(generator, tokenIndex.getTokens()));
        isGenerationNeeded = false;
      }
      return contents;
    },
    onWatch: (event: string, path: string) => {
      const absolutePath = resolve(sourceDirectory, path);
      const relativePath = relative(sourceDirectory, absolutePath);
      if (relativePath === ".." || relativePath.startsWith(`..${sep}`) || isAbsolute(relativePath)) return;
      // A directory's own event may stand for files the watcher reports nothing else about
      if (["addDir", "unlinkDir"].includes(event)) isScanNeeded = true;
      else if (absolutePath.endsWith(".vue")) dirtyPaths.add(absolutePath);
    },
  };
};
