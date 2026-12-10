import { GITHUB_URL_PREFIX, TODO_MARKER } from "#src/services/sweeps/todos/constants";
import { getTodoMarkers } from "#src/services/sweeps/todos/getTodoMarkers";
import { readRepositoryFile } from "#src/workspace/readRepositoryFile.test";
import { describe, expect, test } from "vitest";

// A workaround for an upstream gap names the gap in its todo: a GitHub link to the issue, pull request or release that
// ends it, or the unfiled form followed by the `owner/repo` the gap is in. `todos.test.ts` accepts a link to anywhere
// and any unfiled line, so the workaround files are read for the form that names the gap.
describe("workaroundTodos", () => {
  test("a workaround for an upstream gap names the gap in a todo", () => {
    expect.hasAssertions();

    const workaroundPaths = ["apps/web/configuration/vue.ts", "pnpm-workspace.yaml"];
    const repositoryNameRegex = /\b[\w.-]+\/[\w.-]+\b/u;

    expect(
      workaroundPaths.flatMap((path) =>
        readRepositoryFile(path)
          .split("\n")
          .flatMap((lineText, index) => {
            if (!lineText.includes(TODO_MARKER)) return [];
            const unfiledText = lineText.slice(lineText.indexOf(TODO_MARKER) + TODO_MARKER.length);
            const isNamed = getTodoMarkers(lineText).every(
              ({ isUnfiled, url }) =>
                url.startsWith(GITHUB_URL_PREFIX) || (isUnfiled && repositoryNameRegex.test(unfiledText)),
            );
            return isNamed ? [] : [`${path}:${index + 1}`];
          }),
      ),
    ).toStrictEqual([]);
  });
});
