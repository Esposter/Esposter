import {
  JUDGE_NAME_REGEX,
  JUDGED_CLAUSE_REGEX,
  NO_FRAME_REGEX,
} from "#src/services/genshinParity/componentReference/constants";

// The component folders no route holds, each named with what it lacks. A folder with a committed snapshot is held by it.
// Any other is held by its nearest ledger row, the row at or above it, when that row's judged clause names a screen or a
// Reference id that judges it, or says why the folder has no 2D frame. Every other folder is owed, the owed ones named
export const findOwedComponents = (
  folders: readonly string[],
  rows: readonly { folders: string[]; notes: string }[],
  snapshotFolders: ReadonlySet<string>,
  judgingNames: ReadonlySet<string>,
): string[] =>
  folders.flatMap((folder) => {
    if (snapshotFolders.has(folder)) return [];
    const [nearest] = rows
      .flatMap(({ folders: rowFolders, notes }) =>
        rowFolders
          .filter((rowFolder) => folder === rowFolder || folder.startsWith(`${rowFolder}/`))
          .map((rowFolder) => ({ depth: rowFolder.length, notes })),
      )
      .toSorted((a, b) => b.depth - a.depth);
    if (!nearest) return [`${folder}: no ledger row covers it`];
    const clause = JUDGED_CLAUSE_REGEX.exec(nearest.notes)?.groups?.clause ?? "";
    const judges = Array.from(clause.matchAll(JUDGE_NAME_REGEX), ([name]) => name).some((name) =>
      judgingNames.has(name),
    );
    return judges || NO_FRAME_REGEX.test(clause) ? [] : [`${folder}: its notes name no judge`];
  });
