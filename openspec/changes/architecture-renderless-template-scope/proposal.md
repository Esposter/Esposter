# Renderless template scope

`vite/vueOptions.ts` turns `vue/valid-template-root` off for every `.vue` file. The comment there says the off exists for renderless and scene pieces, whose template is empty by design. The off reaches every file in the tree, so a `.vue` file with an invalid or multiple template roots passes lint silently, including one that is not renderless. The lint-directives design allows a rule-level override for one definition, one fixture class or one vendored declaration, and says a file that needs one line excused stays a directive. Renderless pieces are many separate files, so the repository-wide off fits none of the three shapes.

## What changes

- The rule is off only for the files whose template is empty by design, not for the tree.
- A `.vue` file outside that list keeps the rule on, so a real root defect fails lint.
- A file that gains or loses its template is caught by a test, so the list cannot drift from the tree.

## End state

The rule is on for every `.vue` file. The renderless pieces are named in one override, each file with its reason in the override's comment, and the exemption shape that names them is written into the lint-directives design beside the three existing shapes.

## Capabilities

None. The change narrows a tooling configuration and adds a shape to a design page, so it carries no spec delta.
