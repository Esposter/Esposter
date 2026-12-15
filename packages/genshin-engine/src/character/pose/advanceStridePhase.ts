// One turn per stride of actual horizontal travel, including a partial step between simulation ticks
export const advanceStridePhase = (stridePhase: number, travelMetres: number, strideMetres: number): number =>
  stridePhase + (Math.PI * 2 * travelMetres) / strideMetres;
