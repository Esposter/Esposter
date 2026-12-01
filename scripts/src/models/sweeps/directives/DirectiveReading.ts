import type { DirectiveRecord } from "#src/models/sweeps/directives/DirectiveRecord";

// The directives read from a set of files, with the paths the parser could not read, whose directives are not counted
export interface DirectiveReading {
  directives: DirectiveRecord[];
  unparsedPaths: string[];
}
