import type { HostedAssetProduct } from "#src/models/hostedAssets/HostedAssetProduct";

import { HostedAssetSourceKind } from "#src/models/hostedAssets/HostedAssetSourceKind";
import { getHostedAssetLockFilePath } from "#src/services/hostedAssets/getHostedAssetLockFilePath";
import { CloudflareEnvironment, HostedAssetOriginMap, StorageBucket } from "@esposter/db-schema";
import { DATA_ROOT } from "@esposter/shared-node/cache";
import { GameDataset } from "genshin-world/definitions";
import { dirname, join } from "node:path";

// The lock's file name, which the keys file it renders names in its header
export const GAME_DATA_LOCK_FILE_NAME = "gameDataLock.json";
// The lock's path from the repository root, as git names it
export const GAME_DATA_LOCK_REPOSITORY_PATH = "packages/genshin-world/src/generated/gameDataLock.json";
// The product name the lock keys render under, which prefixes the keys constants and their types (`GameDataKeys`,
// `GameDataKey`)
export const GAME_DATA_PRODUCT_NAME = "GameData";
// Genshin's game data as one product: its objects in the shared hosted bucket, each dataset a scope, named by its lock
export const GAME_DATA_PRODUCT: Extract<HostedAssetProduct, { bucket: StorageBucket }> = {
  bucket: StorageBucket.PublicHostedAssets,
  lockRepositoryPath: GAME_DATA_LOCK_REPOSITORY_PATH,
  name: GAME_DATA_PRODUCT_NAME,
  scopes: Object.values(GameDataset),
  source: { kind: HostedAssetSourceKind.Records },
};
// The lock is the one committed file that names every published object, and the only one a publish rewrites
export const GAME_DATA_LOCK_PATH: string = getHostedAssetLockFilePath(GAME_DATA_PRODUCT);
// The nested keys a publish writes beside the lock, which code imports in place of the lock's own key strings
const GAME_DATA_KEYS_FILE_NAME = "gameDataKeys.ts";
export const GAME_DATA_KEYS_PATH: string = join(dirname(GAME_DATA_LOCK_PATH), GAME_DATA_KEYS_FILE_NAME);
// The names of the two nested constants that file exports, which its readers find them by
export const GAME_DATA_KEYS_NAME = `${GAME_DATA_PRODUCT_NAME}Keys`;
export const GAME_DATA_INDEX_KEYS_NAME = `${GAME_DATA_PRODUCT_NAME}IndexKeys`;
// Where a step reads what another step published is the dev environment's hosted origin.
// It holds every object the lock names, as prod does.
export const GAME_DATA_DEV_BASE_URL: string = HostedAssetOriginMap[CloudflareEnvironment.Development];
// The catalogue as people write it, which `genshin:data authored` publishes, and the outlines the game draws of its
// Areas, which `fitAreaOutlines` alone publishes. A reader joins the two
export const CATALOGUE_KEY: string = `${GameDataset.Catalogue}/catalogue`;
export const CATALOGUE_OUTLINES_KEY: string = `${GameDataset.Catalogue}/outlines`;
// The login's age rating, the one authored record of a dataset a fit otherwise publishes, so it is published as its key
export const AGE_RATING_KEY = "login/ageRating";
// The domains' challenge levels, which `genshin:data authored` publishes from their committed file for the world's gate
export const DOMAIN_CHALLENGE_LEVELS_KEY = "domainChallengeLevels/levels";
// The folder the login's music recordings are written to and published from.
// It is a working copy beside the machine's other data.
// The lock names every recording once it is published, so no recording is kept in the repository.
export const LOGIN_RECORDINGS_FOLDER = "login-recordings";
export const LOGIN_RECORDINGS_DIRECTORY: string = join(DATA_ROOT, LOGIN_RECORDINGS_FOLDER);
