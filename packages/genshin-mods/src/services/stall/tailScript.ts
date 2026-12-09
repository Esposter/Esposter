// The plugin's node script, run as `node --input-type=module -e` with its request on stdin: the last `bytes` of the
// File named there, written to standard output as bytes. The engine's file read refuses a file past 4 MiB, and a
// Command's output file can grow past that, so the end is read here, where a file can be sought to its tail
export const TAIL_SCRIPT = `import { closeSync, fstatSync, openSync, readFileSync, readSync } from "node:fs";
const { bytes, path } = JSON.parse(readFileSync(0, "utf8"));
const fd = openSync(path, "r");
const size = fstatSync(fd).size;
const length = Math.min(size, bytes);
const buffer = Buffer.alloc(length);
readSync(fd, buffer, 0, length, size - length);
closeSync(fd);
process.stdout.write(buffer);
`;
