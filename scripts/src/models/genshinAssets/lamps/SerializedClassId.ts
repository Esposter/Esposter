// Unity's numbers for the classes a layer's lamps are read from
export const SerializedClassId = { GameObject: 1, Transform: 4, Light: 108, MonoBehaviour: 114 } as const;
export type SerializedClassId = (typeof SerializedClassId)[keyof typeof SerializedClassId];
