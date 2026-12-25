import { getWeaponMeshMap } from "#src/services/genshinAssets/weapons/getWeaponMeshMap";
import { describe, expect, test } from "vitest";

describe(getWeaponMeshMap, () => {
  const FOLDER = "Equip_Sword_Blunt";
  const MESH_NAME = "Equip_Sword_Blunt_Model";
  const folderMeshMap = new Map([[FOLDER, MESH_NAME]]);
  const heldRow = { awakenTexture: `a/a/AvatarEquip/${FOLDER}/a/a`, id: 11_101 };
  const bareRow = { awakenTexture: "a/a/AvatarEquip/Equip_Sword_Silver/a/a", id: 11_102 };

  test("a row whose folder names no mesh is recorded with none, not a guessed one", () => {
    expect.hasAssertions();

    const { weaponIdMeshMap, weaponIdsWithoutMesh } = getWeaponMeshMap([heldRow, bareRow], folderMeshMap);

    expect(weaponIdMeshMap).toStrictEqual({ [heldRow.id]: { folder: FOLDER, mesh: MESH_NAME } });
    expect(weaponIdsWithoutMesh).toStrictEqual([bareRow.id]);
  });
});
