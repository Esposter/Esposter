// The marker a finished conversion step leaves beside its output, written only after the step's scripts exit 0
export const getStepMarker = (output: string): string => `${output}.complete`;
