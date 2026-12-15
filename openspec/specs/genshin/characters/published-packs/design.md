# Published character packs

## Decision

The owner has stated that HoYoverse permits redistributing the official character packs. The app therefore publishes each pack to the public game data bucket, so a browser reads a character's model from the public bucket. No written grant is in the repository, so the basis is the owner's statement, cited under Sources.

The packs' bundled terms still say not to redistribute (「请勿二次配布」, or 「请勿二配」 in one model's terms), and they name miHoYo as the model's copyright holder or provider. The publish carries each pack's terms files unchanged, so the credit and the terms reach a reader with the model. The decision rests on the owner's permission, not on those terms.

## Layout

Each file of an avatar folder publishes to `public-hosted-assets` under `characterPacks/<avatar id>/<path>`, with the path kept inside the folder and written with forward slashes. That covers the model, its textures, its `sph` files, its terms files, and the pack's own `manifest.json`, which publishes unchanged. Both environments' buckets hold the same names. `genshin:data prune` reaches only the game data datasets, so it never deletes a pack; the publish deletes the file a pack drops.

## Publish

The command is `pnpm -C scripts genshin:assets character-packs`, with `--directory` naming the packs' folder and `--dry-run` reporting the counts and writing to neither account.

```mermaid
flowchart LR
  DIR["the packs' folder: one folder per avatar id"] --> READ["readCharacterPackFiles: every file, named by its avatar id and path"]
  READ --> DEV["dev account: every file under its name"]
  READ --> PROD["prod account: every file under its name"]
  READ --> INDEX["buildCharacterPackIndex: each folder checked against its manifest"]
  DEV --> LOCK["the index published to both accounts, then the lock committed"]
  PROD --> LOCK
  INDEX --> LOCK
```

Both accounts upload in parallel, and each file replaces the account's copy under the same name. Before any upload, the index is built from the same listing, and a folder whose files disagree with its manifest stops the publish there. Once both accounts hold every file, the index is published to both through the game data publish step, which commits the lock, so no account lists a file it does not hold. Only after that commit is a key under `characterPacks/` that the packs no longer hold deleted from each account, so a dropped file is removed once the index has stopped naming it, and a failed publish leaves the dropped copy for the next run to remove.

## The world reads the packs

How the world reads the packs, from the index through the cache to each pack's reader, is set out in [the characters index](../README.md#how-the-world-reads-a-pack).

A successful preload evicts the pack entries under the packs' folder that the index no longer names, so a republished file's older copy is removed once every file of the index is held. An eviction that fails is logged and leaves that copy for a later preload to remove, so the copy stays until one succeeds. A failed preload removes nothing.

## The launch bar shows the download

The game's first bar is the plain bar on its login screen, which follows the title's click. The download starts on that click: the title is where the player begins the login, and the game's own download begins there too. Its foot then reads "Preparing to download resources" and "Checking for updates...", and once bytes are fetched "Downloading resources..." (`GameTextKey.LoginDownloading`, text id 1323480176) over the bar's share, which the English recording and the owner's capture of the Japanese client both show as a percent to two places (`{data-root}/genshin-parity/captures/session-2.mp4` from 17 seconds, `{data-root}/genshin-parity/captures/yt-rBnfA4pXw6U.mp4`). The words go once the share is whole, and "Preparing to load data" follows. The screen's `LoginStatusStep` holds the step, the timers of `LOGIN_STATUS_STEPS` give the checks their time and a download with nothing to fetch leaves the game's own steps to show, so a warm visit shows what the game shows with nothing to download: "Preparing to download resources", "Checking for updates...", "Loading game..." at 0.00%, then "Preparing to load data" over a full bar (`packages/genshin-world/src/components/Login/Screen/Index.vue`).

The composable's `isDownloading` is true only while a planned file is still being fetched, so a set with nothing pending never shows the line (`packages/hosted-assets/src/composables/useHostedAssetsPreload.ts`).

The elemental loading screen is the scene's own load after the door, and the game's shows no download on it. So the character packs and the game data lock's objects and indexes download from the title's click, the launch bar reports their share, and the door waits on the bar's full share as the game's does. A failed file puts the game's failure line and a retry on that bar, in the words' and the share's places. The elemental screen takes the world's steps alone.

## Not built

- An upload does not compare content first, so an unchanged file uploads again on a rerun.
- The download's total size is not shown. The text map holds `Downloaded: {0:F2}GB/{1:F2}GB` (text id 2598187350), but no captured frame of the login's download shows it, so the bar shows the share alone. A capture showing the total on the login would add it beside the line.

## Rejected

- **Hosting the official packs in the app's own storage, served to every visitor.** Each pack's bundled terms forbid redistributing it, so the app held no pack and each copy stayed one a player or a developer already had. The owner's permission overturned this, and the Decision above publishes the packs on it.

## Key files

| File                                                                           | Role                                                                                       |
| :----------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------- |
| `scripts/src/services/genshinAssets/commands/characterPacksCommand.ts`         | The `character-packs` command: the dry run, the counts and the publish                     |
| `scripts/src/services/genshinAssets/characterPacks/readCharacterPackFiles.ts`  | Every file of every avatar folder, named by its object key                                 |
| `scripts/src/services/genshinAssets/characterPacks/publishCharacterPacks.ts`   | Uploads every file to both accounts under its name                                         |
| `scripts/src/services/genshinAssets/characterPacks/pruneCharacterPacks.ts`     | Deletes the keys the packs no longer hold, after the index that stops naming them commits  |
| `scripts/src/services/genshinAssets/characterPacks/constants.ts`               | The packs' default folder and the key prefix they publish under                            |
| `scripts/src/services/genshinAssets/characterPacks/buildCharacterPackIndex.ts` | The index of every avatar, built from the same listing the upload publishes                |
| `scripts/src/services/genshinAssets/characterPacks/toCharacterPackAvatar.ts`   | One avatar's entry, refused unless its files match its manifest's bytes and sha256         |
| `scripts/src/services/gameData/publishGameDataStep.ts`                         | Publishes the index to both accounts, then commits the lock                                |
| `packages/genshin-world/src/services/character/readCharacterPackReaders.ts`    | Each avatar's reader, its files fetched from their hosted urls when the world opens        |
| `packages/genshin-world/src/services/character/createCharacterPackReader.ts`   | A pack's model, terms and textures, each found by the pack's own names                     |
| `scripts/src/models/genshinAssets/characterPacks/CharacterPackFile.ts`         | One file read from disk, with its object key and size                                      |
| `scripts/src/services/hostedAssets/createHostedAssetBucketClientMap.ts`        | The bucket client each environment is published through, shared with the game data publish |
| `packages/genshin-text/src/models/GameTextKey.ts`                              | The launch loading bar's download line, failure line and retry, by their text ids          |

## Sources

- The owner's statement that HoYoverse permits redistributing the packs. No written grant is in the repository.
- The download line and its order: the owner's capture of the Japanese client, `{data-root}/genshin-parity/captures/session-2.mp4` from 17 to 28 seconds (the current build), and the English recording `yt-rBnfA4pXw6U.mp4`, both read frame by frame.
- The bundled terms, read from each release's own file: `{data-root}/character-packs/extracted/10000006/丽莎/使用规则.txt`, which names miHoYo as copyright holder, and `{data-root}/character-packs/extracted/10000030/readme【一定要看】.txt`, which names miHoYo as provider.
