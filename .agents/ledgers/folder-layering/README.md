# Folder layering

The question is whether each folder holds one layer's kind of file and holds no file of a kind its layer's name does not allow — the layer-by-kind rule of the `file-organization` skill (`references/layer-placement.md`) — and whether a folder holding more layered files than the flat limit splits them into feature subfolders.

## Areas

Every tracked file its `Scope` names is a cell, and `pnpm ai:sweep:status folder-layering` says which folders still hold open files. The findings are the scan's own output, read fresh each time, so this folder keeps no notes file.

## Find recipe

```bash
pnpm ai:sweep:folder-layering
```

The scan lives in `scripts/src/services/sweeps/folderLayering/`, because a folder's kind is read from its files' exports and a grep cannot tell a value set from a map. It prints one line per folder with a reason: `mixed` (layered kinds side by side), `misfiled` (a file of a kind its layer folder's name does not allow) or `flat` (more layered files than the flat limit, outside a `shared` bucket), with each file and the kind it was read as.

## The check and the candidates

`mixed` and `misfiled` are decided by a file's own syntax, so the workspace suite `scripts/src/workspace/packages/folderLayering.test.ts` fails on every such folder the scan prints. It is the known backlog this ledger drains. `flat` is a candidate list and no suite holds it: whether a folder's files split by the one feature that consumes them is the sole-consumer judgement of the pass, and a folder of one feature's files is not nested further. Its cases are `getFolderLayeringFindings.test.ts`, which is what keeps "prove the scan can fail" proved.

## Deciding a `flat` candidate

A flat folder splits only where files have one consumer: a subfolder holds the files that a single other folder consumes
alone, and it is made only for more than four of them, so it is more than a rename. The candidate is closed with no move
where the folder is one feature whose files most of its siblings share, where its files are the package's public exports
(no importer inside the package), or where each file is a command or handler the parent registers. A move renames paths,
which opens each moved file as a new cell, so a split is made for a cluster, never for a file or two.

## Exclusions

- A folder named `shared` is never flat: the skill keeps the shared bucket whole however large it grows.
- Generated output, suites, declarations and `.vue` components sit outside the count. Component folders are the `crowded-directories` scan's, at ten `.vue` files.
- `constants.ts` and entry points (a script's `index.ts`) have their own homes and are not layered.
