import {
  JUDGE_NAME_REGEX,
  JUDGED_CLAUSE_REGEX,
  NO_FRAME_REGEX,
  OWED_REFERENCE_REGEX,
} from "#src/services/genshinParity/componentReference/constants";

// The component folders nothing judges, each named with what it lacks. A folder with a committed snapshot is held by it.
// Any other is judged by its nearest ledger row, the row at or above it, when that row's judged clause names a screen or
// A reference id that judges it, says why the folder has no 2D frame, or its open clause lists the folder's reference as
// Owed. An owed reference is a debt the ledger records, not a judge, so it leaves once the folder is held. Every other
// Folder is unjudged, the unjudged ones named
export const findUnjudgedComponents = (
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
    return judges || NO_FRAME_REGEX.test(clause) || OWED_REFERENCE_REGEX.test(nearest.notes)
      ? []
      : [`${folder}: its notes name no judge and list no owed reference`];
  });
