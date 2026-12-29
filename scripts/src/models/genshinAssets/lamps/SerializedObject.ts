// One object of a serialized file as its raw bytes: the Unity class it is of by its number, and its path ID
export interface SerializedObject {
  bytes: string;
  classId: number;
  pathId: string;
}
