# Renderless template scope

## Why

`vite/vueOptions.ts` turns `vue/valid-template-root` off for the whole tree to accommodate renderless and scene components that keep empty templates. The blanket exemption also hides invalid template roots in other components. The lint-directives design needs a fourth exemption shape that represents these renderless pieces by path.

## What Changes

- The rule is off only for the files whose template is empty by design, not for the tree.
- A `.vue` file outside that list keeps the rule on, so a real root defect fails lint.
- A file that gains or loses its template is caught by a test, so the list cannot drift from the tree.

## End state

The rule is enabled by default. One override names the renderless pieces by path and gives their shared reason. The lint-directives design describes this shape beside the three existing shapes.

## Capabilities

None. The change narrows a tooling configuration and adds a shape to a design page, so it carries no spec delta.
