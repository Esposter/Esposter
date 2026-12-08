# Image Studio page width

## Why

Commit 6e042e7c2a ("the page is a centred column") capped the Image Studio page at a centred `max-w-2xl` column, a 42rem measure, on the page's root element. The styling rule in `.agents/skills/styling/references/layout.md` says a page uses its full width, and reserves a `max-width` for running prose alone or a hero or search field. The Image Studio page is a prompt form, controls and a generated image, which is neither prose nor a hero, so the rule applies and the centring is an exception to it. No spec records that exception, so the choice is undecided rather than decided.

## What needs deciding

The owner decides between two outcomes:

- **Follow the convention.** Remove `mx-a max-w-2xl w-full` from `apps/web/app/components/ImageStudio/Index.vue`, so the page fills its width like the other pages. The generated image and the form then stretch with the window.
- **Record an exception.** Keep the centred column and write it into `openspec/specs/image-studio/` as a stated decision, with its reason (a single prompt-and-result tool reads better at a measure), and add the exception to `layout.md` beside the prose and hero cases so the rule and the page agree.

## What changes

Once the owner picks one, the change does what it names: the component follows the chosen outcome, and the image-studio README and the styling reference say the same thing about it.

## Not in this change

- Any other Image Studio layout work, such as the LoRA panel or the result's size.
- Changing the width of any other page.
