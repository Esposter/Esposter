## 1. The subscription context

- [ ] 1.1 Replace the context's instance with a mounted flag set by a hook registered in the setup frame, and start and stop the subscription from the flag and the scope. Verify: tests named after the scenarios 'a subscription established after an await is torn down with its owner', 'a subscription handed a scope removes its listeners when that scope stops', 'a subscription waits for its owner to mount' and 'a subscription established after its owner mounted starts at once', seen failing first, with the existing suite's instance-built case rewritten to build from a scope.

## 2. The data readers

- [ ] 2.1 Register `useReadData`'s mount hook before its session await and stop its watch with a captured scope. Verify: tests named after the scenarios 'a signed-out reader reads local data once mounted', 'a signed-in reader reads from the session without waiting for mount', 'a failed read is alerted and not thrown' and 'the session watch stops with its owner', seen failing first.
- [ ] 2.2 Tear `useUserSubscribables`'s room listener down through a captured scope. Verify: the `useSubscribables` suite passes and a search of the repo for the instance getter in a non-test file finds nothing outside the Phaser package.

## 3. The Phaser events

- [ ] 3.1 Read the parent's attributes in `useInitializeGameObjectEvents` through the attributes API. Verify: tests named after the scenarios 'a game object listens only to the events its parent passed' and 'a game object with no passed events is left non-interactive', seen failing first, and the package suite passes.

## 4. Docs

- [ ] 4.1 Add the hook-before-await rule and the scope-teardown rule to the `vue-composable-patterns` skill, and write the capability's built design when the part is archived. Verify: `pnpm exec openspec validate --all --strict --no-interactive` passes and no skill still tells a reader to capture the instance.
