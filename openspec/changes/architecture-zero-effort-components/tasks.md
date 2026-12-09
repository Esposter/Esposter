## 1. Survey node kinds declared once

- [ ] 1.1 Write first the tests 'a survey kind is drawn by its own declaration' and 'a survey kind with no extras draws none' in a `SurveyNodeViewMap.test.ts` beside the new map, and see them fail against the five maps. Verify: both fail on the current maps, and the line counts of the five map files and their ten consumers are recorded in the design's Phase 1 record.
- [ ] 1.2 Replace the five maps with one `SurveyNodeViewMap` holding each kind's icon, field component and optional extras, and move the ten consumers to read it. Record in the design what each consumer found awkward and what the map took because of it. Verify: the two scenarios of phase 1 pass, and the survey field and creator suites pass.
- [ ] 1.3 Delete the five old map files and their imports, and sweep their names across `openspec` and `.agents`. Verify: a search for the five old names finds nothing, the survey suites pass, and the net line count is recorded in the design.

## 2. Editor shell takes one declaration

- [ ] 2.1 Write first the tests 'an editor's shell draws the regions its declaration names' and 'an editor with no mode or tool reports only its selection' in `apps/web/app/components/Editor/Shell.test.ts`, and see them fail against the current props. Verify: both fail on the current shell, and the baseline line counts of the five editors and the shell are recorded.
- [ ] 2.2 Give each editor one declaration beside its layout, let `apps/web/app/components/Editor/Shell.vue` take it with the context, and move the five editors onto it. Record in the design what each editor found awkward, including whether the page builder's registry can sit beside its layout, since it is built inside its component. Verify: the two scenarios of phase 2 pass, the five editor suites pass, and a driven-browser look at each editor matches its look before the change.
- [ ] 2.3 Delete the five separate editor props and the editor-type prop, and sweep the old prop names. Verify: a search for the removed prop bindings finds nothing outside the shell's own tests, and the net line count is recorded in the design.

## 3. Dashboard grid reads its options from the dashboard

- [ ] 3.1 Write first the tests 'a visual's preview and its editor read the same compact type' and 'a group's visuals keep the layout options of the dashboard that holds them' in `apps/web/app/components/Dashboard/Visual/Preview/Container.test.ts` and `apps/web/app/components/Dashboard/Visual/Group.test.ts`, and see them fail against the prop chain. Verify: both fail on the current prop chain, and the record in the design states whether the preview draws the open dashboard or another one.
- [ ] 3.2 Read the collision mode and compact type from the dashboard in `Dashboard/Grid/Index.vue`, `Dashboard/Visual/Index.vue`, `Dashboard/Visual/Group.vue` and `Dashboard/Visual/Preview/Container.vue`, and take the props off `Dashboard/Index.vue`. Record in the design what the preview needed. Verify: the two scenarios of phase 3 pass, and the Dashboard suites pass.
- [ ] 3.3 Delete the grid option props and their bindings in `Dashboard/Editor/Content.vue`, and sweep the old names. Verify: a search for the removed props finds nothing, and the net line count is recorded in the design.

## 4. PDF viewer parts read the viewer they sit in

- [ ] 4.1 Write first the tests 'a viewer part reads the state its viewer provides' and 'a viewer part drawn outside a viewer throws a named error' in `apps/web/app/components/Pdf/Viewer/Toolbar.test.ts` and `apps/web/app/components/Pdf/Viewer/Sidebar.test.ts`, and see them fail against the props. Verify: both fail on the current props.
- [ ] 4.2 Add `providePdfViewer` and `injectPdfViewer` to `packages/vue-pdfjs-headless`, provide the state in `apps/web/app/components/Pdf/Viewer/Index.vue`, and have the seven parts inject it. Record in the design how Sidebar's page-scoped viewer object is replaced, whether by a field of the provided viewer or a second provider. Verify: the two scenarios of phase 4 pass, the PDF viewer suites pass, and the package's index test passes.
- [ ] 4.3 Delete the viewer and annotations props of the seven parts and their bindings, and sweep the old names. Verify: a search for the removed props finds nothing, and the net line count is recorded in the design.
