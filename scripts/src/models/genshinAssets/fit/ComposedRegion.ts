// A region as its pieces are composed: its id, and each area's outline, which its piece is the surface of
export interface ComposedRegion {
  areas: { id: string; outline: { x: number; z: number }[] }[];
  id: string;
}
