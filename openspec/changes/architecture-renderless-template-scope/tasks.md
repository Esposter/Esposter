## 1. Renderless pieces

- [ ] 1.1 Add the renderless exemption shape to the lint-directives design beside the three existing shapes, with the alternatives the design rejects. Verify: `pnpm exec openspec validate architecture-renderless-template-scope --strict --no-interactive` passes, and the shapes section names four shapes.
- [ ] 1.2 Write a workspace test that fails on a tracked `.vue` file with an empty template that is not in the override's list, and on a listed file whose template has content. Verify: the test is seen failing on a file temporarily left out of the list, then passes on the tree.
- [ ] 1.3 Replace the repository-wide `vue/valid-template-root` off in `vite/vueOptions.ts` with the override naming the renderless files, each comment line stating what the list is. Verify: `vp run lint` from the repository root passes on the tree.
- [ ] 1.4 Prove the rule is on for the rest of the tree: a `.vue` file with multiple template roots outside the list fails `vp run lint`, and the probe file is removed. Verify: the lint's failing output names that file, and the tree is restored with no diff.
