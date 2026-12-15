import { readHuggingFaceToken } from "#src/services/hostedAssets/huggingFace/readHuggingFaceToken";
import { listFiles } from "@huggingface/hub";

// The path of every file a repository holds under each of the scopes. The whole repository is listed and filtered,
// Since a folder that holds nothing yet is not found, and a repository holds only its published objects and its card
export const listHuggingFacePaths = async (repository: string, scopes: readonly string[]): Promise<string[]> => {
  const accessToken = readHuggingFaceToken();
  const paths: string[] = [];
  for await (const entry of listFiles({ accessToken, recursive: true, repo: { name: repository, type: "model" } }))
    if (entry.type === "file" && scopes.some((scope) => entry.path.startsWith(`${scope}/`))) paths.push(entry.path);
  return paths;
};
