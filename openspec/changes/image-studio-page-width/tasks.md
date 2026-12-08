# Tasks

## 1. Decide

- [ ] 1.1 The owner chooses between following the full-width convention and recording a centred-column exception, and says which in the change's proposal.

## 2. Apply the choice

- [ ] 2.1 If the page follows the convention: remove `mx-a max-w-2xl w-full` from `apps/web/app/components/ImageStudio/Index.vue` and check the page at a wide viewport. Verify: the scenario 'The page fills a wide window' holds at 1280px wide, its root element carrying no `max-width`.
- [ ] 2.2 If an exception is recorded: write the centred column and its reason into `openspec/specs/image-studio/README.md`, and add the exception beside the prose and hero cases in `.agents/skills/styling/references/layout.md`. Verify: the styling rule and the page's width name the same exception.
- [ ] 2.3 Replace the "No open work" line in `openspec/specs/image-studio/README.md` with a link to this change until it is archived.
