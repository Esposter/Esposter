import { computeSurfaceNormals } from "#src/kits/computeSurfaceNormals";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { BufferAttribute, BufferGeometry, SphereGeometry } from "three";
import { describe, test } from "vitest";

// A sphere's segments each way: a small stack's surface of hundreds of corners, and a sculpture's of thousands
const BENCH_SEGMENT_COUNTS = [16, 128];
// Both loops are compiled only after many calls, so the shared counts would time the interpreter
const BENCH_ITERATIONS = 200;

// The normals read and written as plain numbers against three's own, `vs base` the throughput ratio to three's within
// Each count
describe(computeSurfaceNormals, () => {
  test.for(BENCH_SEGMENT_COUNTS)("%i segments", async (count, { bench }) => {
    const sphere = new SphereGeometry(1, count, count);
    const positions = new Float32Array(sphere.getAttribute("position").array);
    const indices = new Uint32Array(sphere.getIndex()?.array ?? []);
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(positions, 3));
    geometry.setIndex(new BufferAttribute(indices, 1));
    await bench.compare(
      bench("native", () => {
        // A new geometry's normals are laid in a new buffer, as the engine's are
        geometry.deleteAttribute("normal");
        geometry.computeVertexNormals();
      }),
      bench("plain numbers", () => {
        computeSurfaceNormals(positions, indices);
      }),
      { ...BENCHMARK_RUN_OPTIONS, iterations: BENCH_ITERATIONS, warmupIterations: BENCH_ITERATIONS },
    );
  });
});
