import type { CommitOperation } from "@huggingface/hub";

import { readHuggingFaceToken } from "#src/services/hostedAssets/huggingFace/readHuggingFaceToken";
import { commit } from "@huggingface/hub";

// One commit to the repository's main branch, over Xet, which a large file needs. Nothing is committed for no
// Operations, so a caller with nothing to change makes no request
export const commitHuggingFace = async (
  repository: string,
  title: string,
  operations: CommitOperation[],
): Promise<void> => {
  if (operations.length === 0) return;
  await commit({
    accessToken: readHuggingFaceToken(),
    operations,
    repo: { name: repository, type: "model" },
    title,
    useXet: true,
  });
};
