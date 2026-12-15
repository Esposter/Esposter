import { NPM_REGISTRY_URL } from "#src/services/shared/constants";
import { fetchResponse } from "#src/services/shared/fetchResponse";
import { InvalidOperationError, Operation } from "@esposter/shared";

// Whether the registry holds one version of a package. The query string keeps a cache from answering a 404 it saw
// Before the publish, which is how a version that has landed reads as absent for a while
export const checkIsVersionPublished = async (packageName: string, version: string): Promise<boolean> => {
  const response = await fetchResponse(
    `${NPM_REGISTRY_URL}/${packageName.replaceAll("/", "%2F")}/${version}?t=${Date.now()}`,
  );
  if (response.status === 404) return false;
  else if (response.ok) return true;
  else throw new InvalidOperationError(Operation.Read, packageName, `the registry answered ${response.status}`);
};
