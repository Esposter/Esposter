## 1. Survey node kinds declared once

Stopped at measurement, not built: the merged map would not remove lines. See the design's Phase 1 record.

- [ ] 1.1 Write first the tests 'a survey kind is drawn by its own declaration' and 'a survey kind with no extras draws none' in a `SurveyNodeViewMap.test.ts` beside the new map, and see them fail against the five maps. Verify: both fail on the current maps, and the line counts of the five map files and their ten consumers are recorded in the design's Phase 1 record.
- [ ] 1.2 Replace the five maps with one `SurveyNodeViewMap` holding each kind's icon, field component and optional extras, and move the ten consumers to read it. Record in the design what each consumer found awkward and what the map took because of it. Verify: the two scenarios of phase 1 pass, and the survey field and creator suites pass.
- [ ] 1.3 Delete the five old map files and their imports, and sweep their names across `openspec` and `.agents`. Verify: a search for the five old names finds nothing, the survey suites pass, and the net line count is recorded in the design.

## 2. Editor shell takes one declaration

Stopped at measurement, none of 2.1 to 2.3 built: the phase adds lines, so its record in the design holds the numbers and the verdict.

- [ ] 2.1 Write first the tests 'an editor's shell draws the regions its declaration names' and 'an editor with no mode or tool reports only its selection' in `apps/web/app/components/Editor/Shell.test.ts`, and see them fail against the current props. Verify: both fail on the current shell, and the baseline line counts of the five editors and the shell are recorded.
- [ ] 2.2 Give each editor one declaration beside its layout, let `apps/web/app/components/Editor/Shell.vue` take it with the context, and move the five editors onto it. Record in the design what each editor found awkward, including whether the page builder's registry can sit beside its layout, since it is built inside its component. Verify: the two scenarios of phase 2 pass, the five editor suites pass, and a driven-browser look at each editor matches its look before the change.
- [ ] 2.3 Delete the five separate editor props and the editor-type prop, and sweep the old prop names. Verify: a search for the removed prop bindings finds nothing outside the shell's own tests, and the net line count is recorded in the design.
