import { InvalidOperationError } from "#src/models/error/InvalidOperationError";
import { Operation } from "#src/models/shared/Operation";

// A host's file fetched under a timeout and rejected unless the host answers OK. A signal given stops the fetch too,
// Since a caller that cancels a download must not wait for the file to arrive
export const readFileResponse = async (url: string, timeoutMs: number, signal?: AbortSignal): Promise<Response> => {
  const timeoutSignal = AbortSignal.timeout(timeoutMs);
  const response = await fetch(url, { signal: signal ? AbortSignal.any([timeoutSignal, signal]) : timeoutSignal });
  if (!response.ok)
    throw new InvalidOperationError(Operation.Read, url, `HTTP ${response.status} ${response.statusText}`);
  return response;
};
