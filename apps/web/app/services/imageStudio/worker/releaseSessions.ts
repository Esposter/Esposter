import type { ImageStudioSession } from "#src/models/imageStudio/ImageStudioSession";

export const releaseSessions = async (sessions: ImageStudioSession[]): Promise<void> => {
  await Promise.all(sessions.map((session) => session.release()));
};
