import type { Context } from "#server/trpc/context";
import type { ResourceInResource } from "@esposter/db-schema";

import { readProgramParticipantEntities } from "#server/services/program/readProgramParticipantEntities";
import { readResourceContent } from "#server/services/resource/readResourceContent";
import { programResourceSchema } from "#shared/models/resource/program/ProgramResource";

// The two reads a program's status is built from, read together for a caller that holds neither of them
export const readProgramStatusInputs = (db: Context["db"], programId: ResourceInResource["id"]) =>
  Promise.all([readProgramParticipantEntities(db, programId), readResourceContent(programResourceSchema, programId)]);
