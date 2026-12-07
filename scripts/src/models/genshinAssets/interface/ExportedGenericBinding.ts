// A clip's binding to one property: an object's path and a property by CRC32 (a Transform's by 1 for position, 2
// Rotation, 3 scale and 4 Euler angles), and whether the property is a PPtr, which the export writes apart from the
// Floats
export interface ExportedGenericBinding {
  attribute: number;
  isPPtrCurve?: number;
  path: number;
  typeID: string;
}
