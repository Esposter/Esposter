## 1. Collect, then rewrite

- [x] 1.1 Write the instance-proxy ban as a selector ban over the component tests, leave it uncommitted, and collect every violation with the whole-workspace lint run that does not stop at the first failing package. Verify: the run lists each violating file, and a fixture the ban refuses shows the scan can fail.
- [x] 1.2 Rewrite each violating file's tests, the largest first, to click the child's element, read the DOM or await the tick directly. Verify: each file's suite passes in the virtual DOM, run in the background while the next file starts.

## 2. Hold the line

- [x] 2.1 Commit the ban with the last rewritten file, its message naming the replacement. Verify: tests named after the scenarios 'a component test reading a wrapper instance fails lint' and 'a component test driving the DOM passes lint', seen failing first with the ban off, and the repo-wide lint reports no violation.

## 3. Docs

- [x] 3.1 Rewrite the `testing` skill's component section around the mode-independent forms and write the capability's built design on archive. Verify: `pnpm exec openspec validate --all --strict --no-interactive` passes and no skill example reads a wrapper instance.
