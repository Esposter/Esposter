import type { HostedAssetPreloadSet } from "hosted-assets";

import { DUNGEONS_LICENSE_NOTICE_REGEX } from "#src/services/dungeons/loader/constants";
import { dungeonsLock } from "#src/services/dungeons/loader/dungeonsLock";
import { getHostedAssetPreloadSet } from "hosted-assets";

// Every object the dungeons lock names but the license notices, each under its hosted url once
export const readDungeonsPreloadSet = (origin: string): HostedAssetPreloadSet =>
  getHostedAssetPreloadSet(
    origin,
    Object.entries(dungeonsLock.objects)
      .filter(([key]) => !DUNGEONS_LICENSE_NOTICE_REGEX.test(key))
      .map(([, object]) => object),
  );
