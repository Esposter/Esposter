// A source an output was built from, by name, with the commit it was fetched at or the SHA-256 of its file where it has
// One
export interface ProvenanceSource {
  commit?: string | undefined;
  name: string;
  sha256?: string | undefined;
}
