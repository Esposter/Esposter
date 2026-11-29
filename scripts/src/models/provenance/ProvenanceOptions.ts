import type { ProvenanceSource } from "#src/models/provenance/ProvenanceSource";
import type { ProvenanceTool } from "#src/models/provenance/ProvenanceTool";

// What a stamp is written from: the command that ran, the repository code it ran with, the sources the output was built
// From, each with the commit or SHA-256 it was fetched at where it has one, and the pinned tools the command ran
export interface ProvenanceOptions {
  command: string;
  producerPaths: string[];
  sources?: ProvenanceSource[];
  tools?: ProvenanceTool[];
}
