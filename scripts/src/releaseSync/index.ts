import { readUnpublishedPackages } from "#src/services/releaseSync/readUnpublishedPackages";
import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { runCommand } from "#src/services/timing/runCommand";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { defineCommand } from "citty";

// `pnpm release:sync` — the gate of a release that follows the build: the registry holds the version of every public
// Package. It reads the registry and nothing else, but imports the built `@esposter/shared`, so it runs once the
// Packages are built and before any version is made, tagged or published, and a name npm has never seen stops the
// Release there rather than halfway through the publish (the `file-organization` skill, `references/npm-lifecycle.md`)
await runCommand(
  defineCommand({
    meta: {
      description:
        "Check that npm holds the version of every public workspace package; prints ok, or throws naming each package it lacks",
      name: "release:sync",
    },
    run: async () => {
      const unpublishedPackages = await readUnpublishedPackages(REPOSITORY_ROOT);
      if (unpublishedPackages.length === 0) console.info("ok");
      else
        throw new InvalidOperationError(
          Operation.Read,
          "npm",
          `${unpublishedPackages.map(({ name, version }) => `${name}@${version}`).join(", ")} not on the registry. A new name's first publish and trust entry are made by hand before a release: references/npm-lifecycle.md of the file-organization skill`,
        );
    },
  }),
);
