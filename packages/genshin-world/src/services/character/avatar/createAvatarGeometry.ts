import type { AvatarMesh } from "#src/models/avatar/AvatarMesh";
import type { AvatarView } from "#src/models/avatar/AvatarView";

import { BufferAttribute, BufferGeometry } from "three";

// A mesh's attributes read as views on the binary, each one a typed array over its bytes and not a copy of them
export const createAvatarGeometry = (
  { colors, indices, joints, normals, positions, submeshes, tangents, uvs, weights }: AvatarMesh,
  buffer: ArrayBuffer,
): BufferGeometry => {
  const geometry = new BufferGeometry();
  const float32 = ({ length, offset }: AvatarView, itemSize: number) =>
    new BufferAttribute(new Float32Array(buffer, offset, length), itemSize);
  const uint16 = ({ length, offset }: AvatarView, itemSize: number) =>
    new BufferAttribute(new Uint16Array(buffer, offset, length), itemSize);
  geometry.setAttribute("position", float32(positions, 3));
  geometry.setAttribute("normal", float32(normals, 3));
  geometry.setAttribute("tangent", float32(tangents, 4));
  geometry.setAttribute("uv", float32(uvs, 2));
  if (colors.length > 0) geometry.setAttribute("color", float32(colors, 4));
  geometry.setAttribute("skinIndex", uint16(joints, 4));
  geometry.setAttribute("skinWeight", float32(weights, 4));
  geometry.setIndex(
    indices.isUint32
      ? new BufferAttribute(new Uint32Array(buffer, indices.offset, indices.length), 1)
      : uint16(indices, 1),
  );
  for (const [index, { count, start }] of submeshes.entries()) geometry.addGroup(start, count, index);
  return geometry;
};
