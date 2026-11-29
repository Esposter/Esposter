import type { OperatingSystem } from "#src/models/provenance/OperatingSystem";
import type { ProducerVersion } from "#src/models/provenance/ProducerVersion";
import type { ProvenanceSource } from "#src/models/provenance/ProvenanceSource";
import type { ToolDigest } from "#src/models/provenance/ToolDigest";

import { z } from "zod";

// The provenance stamp an output carries beside it: the game version of the install it was read from,
// The command that wrote it, the operating system, the producer's commit and the pinned tools it ran. It holds no
// Absolute path
export interface Provenance {
  command: string;
  gameVersion: string;
  operatingSystem: OperatingSystem;
  producer: ProducerVersion;
  sources: ProvenanceSource[];
  tools: ToolDigest[];
}

export const provenanceSchema: z.ZodType<Provenance> = z.object({
  command: z.string(),
  gameVersion: z.string(),
  operatingSystem: z.object({ platform: z.string(), release: z.string(), version: z.string() }),
  producer: z.object({ commit: z.string(), isDirty: z.boolean(), producerPaths: z.array(z.string()) }),
  sources: z.array(z.object({ commit: z.string().optional(), name: z.string(), sha256: z.string().optional() })),
  tools: z.array(z.object({ name: z.string(), sha256: z.string() })),
});
