// The held mesh a weapon draws and the folder its own textures are named by, which differ where two weapons share a
// Mesh
export interface WeaponMesh {
  folder: string;
  mesh: string;
}
// Each weapon row's held mesh, by the row's id, and the ids of the rows with none, recorded as having none in place of
// A guessed pairing
export interface WeaponMeshMap {
  weaponIdMeshMap: Record<string, WeaponMesh>;
  weaponIdsWithoutMesh: number[];
}
