import type { Vector } from "#src/models/shared/Vector";

// Lloyd's iterations past which the clusters are taken as they stand, far more than a few thousand vectors ever need
const MAX_ITERATIONS = 100;
// Vectors grouped into as many clusters as there are means by k-means, each vector in the cluster whose mean it lies
// Nearest, the means moved to their clusters' centres and iterated until no vector changes cluster. Returns each
// Vector's cluster. The coordinates stand flat, three numbers a vector, since every vector is measured to every centre
// At each iteration
export const clusterVectors = (vectors: readonly Vector[], means: readonly Vector[]): Int32Array => {
  const coordinates = Float64Array.from(vectors.flat());
  const centres = Float64Array.from(means.flat());
  const clusters = new Int32Array(vectors.length).fill(-1);
  for (let iteration = 0; iteration < MAX_ITERATIONS; iteration++) {
    let isChanged = false;
    for (let index = 0; index < clusters.length; index++) {
      const x = coordinates[index * 3] ?? 0;
      const y = coordinates[index * 3 + 1] ?? 0;
      const z = coordinates[index * 3 + 2] ?? 0;
      // The first centre takes the nearest whatever its distance, since no distance compares below a NaN one
      let nearest = 0;
      let nearestSquaredDistance = Infinity;
      for (let cluster = 0; cluster < means.length; cluster++) {
        const squaredDistance =
          (x - (centres[cluster * 3] ?? 0)) ** 2 +
          (y - (centres[cluster * 3 + 1] ?? 0)) ** 2 +
          (z - (centres[cluster * 3 + 2] ?? 0)) ** 2;
        if (cluster === 0 || squaredDistance < nearestSquaredDistance) {
          nearest = cluster;
          nearestSquaredDistance = squaredDistance;
        }
      }
      if (clusters[index] === nearest) continue;
      clusters[index] = nearest;
      isChanged = true;
    }
    if (!isChanged) break;
    // Each cluster's three sums and its count
    const sums = new Float64Array(means.length * 4);
    for (const [index, cluster] of clusters.entries()) {
      for (let axis = 0; axis < 3; axis++)
        sums[cluster * 4 + axis] = (sums[cluster * 4 + axis] ?? 0) + (coordinates[index * 3 + axis] ?? 0);
      sums[cluster * 4 + 3] = (sums[cluster * 4 + 3] ?? 0) + 1;
    }
    for (let cluster = 0; cluster < means.length; cluster++) {
      const total = sums[cluster * 4 + 3] ?? 0;
      if (total > 0)
        for (let axis = 0; axis < 3; axis++) centres[cluster * 3 + axis] = (sums[cluster * 4 + axis] ?? 0) / total;
    }
  }
  return clusters;
};
