import { describe } from "vitest";

// A resource created and saved with the content given, the state a suite's command or read acts on; answers the save
export const createSavedResource = async <TContent, TSaved>(
  caller: {
    createResource: (input: { name: string }) => Promise<{ contentVersion: number; id: string }>;
    saveResourceContent: (input: { content: TContent; contentVersion: number; id: string }) => Promise<TSaved>;
  },
  name: string,
  content: TContent,
) => {
  const newResource = await caller.createResource({ name });
  return caller.saveResourceContent({ content, contentVersion: newResource.contentVersion, id: newResource.id });
};

describe.todo("createSavedResource");
