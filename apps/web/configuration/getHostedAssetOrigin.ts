import { getCloudflareEnvironment } from "#configuration/getCloudflareEnvironment";

import { HostedAssetOriginMap } from "../../../packages/db-schema/src/services/storage/HostedAssetOriginMap.ts";

export const getHostedAssetOrigin = () => HostedAssetOriginMap[getCloudflareEnvironment()];
