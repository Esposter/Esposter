# Image Studio reference images

## Decisions

- **Starting from a picture comes first.** The picture is encoded, noised part of the way and denoised from there, so it needs only the autoencoder's encoder and the later part of the schedule, on any diffusion model. Rejected: starting with an adapter trained to read references, which needs one to exist for the studio's base.
- **Repainting a marked area follows**, on the same encoder, holding the unmarked part to the original at each step.
- **Everything stays in the browser**, as [server generation](../../rejected/image-studio/server-generation/design.md) records.

## Open questions

- **Pose, line art and character references.** Each needs a control model or adapter trained for the studio's base. Whether any exists for Neta Lumina under terms the page may serve is not checked.
- **Several references at once.** Models built for it, FLUX.2 klein among them, are not checked for licence, browser size or anime quality.
- **Style and character packs the studio hosts**, picked from a list, are what [visitor LoRA files](../../rejected/image-studio/visitor-loras/design.md) waits on.
