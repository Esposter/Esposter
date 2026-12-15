import { InvalidOperationError, Operation } from "@esposter/shared";

// The write token a command reads from the environment when it needs the repository, so it fails on a missing one
// Rather than on the first request
export const readHuggingFaceToken = (): string => {
  const token = process.env.HUGGINGFACE_TOKEN;
  if (!token) throw new InvalidOperationError(Operation.Read, "HUGGINGFACE_TOKEN", "is not set in the environment");
  return token;
};
