import type { RunTask } from "#vite/models/RunTask";
import type { WorkspaceProject } from "#vite/models/WorkspaceProject";

import { getScriptTaskName } from "#vite/services/getScriptTaskName";

// One task for each project that declares the script, run in the project's folder as `pnpm <script>`. The flags a
// Project needs stay in its own manifest, so a new project is covered by declaring the script and nothing here.
// `getTask` adds what the kind of task owns: its cache and what it is ordered after.
export const readScriptTasks = (
  scriptName: string,
  projects: WorkspaceProject[],
  getTask: (project: WorkspaceProject) => Pick<RunTask, "cache" | "dependsOn">,
): [string, RunTask][] =>
  projects
    .filter(({ manifest }) => manifest.scripts?.[scriptName])
    .map((project) => [
      getScriptTaskName(scriptName, project.directory),
      { ...getTask(project), command: `pnpm ${scriptName}`, cwd: project.path },
    ]);
