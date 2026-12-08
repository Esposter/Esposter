# Image Studio reference images

## Decisions

- **A technique is taken only if it is established, small and one control in the panel.** It comes from a published method or a maintained open-source library, it extends the pipeline without a mechanism of the studio's own, and its setting is one field among the panel's. Rejected: building a technique from its paper where nothing maintained does it, and a reference input that needs a screen of its own to set up.
- **Starting from a picture comes first**, by SDEdit (Meng et al., 2021). The picture is encoded, noised part of the way and denoised from there, so it needs only the autoencoder's encoder and the later part of the schedule, on any diffusion model. Rejected: starting with an adapter trained to read references, which needs one to exist for the studio's base.
- **Repainting a marked area follows**, on the same encoder, by blending the unmarked part of the original back in at each step. The mask is painted with an existing open-source drawing library, chosen when it is built.
- **Everything stays in the browser**, as [server generation](../../rejected/image-studio/server-generation/design.md) records.

## Open questions

- **Pose, line art and character references.** Each needs a control model or adapter trained for the studio's base. Whether any exists for Neta Lumina under terms the page may serve is not checked.
- **Several references at once.** Models built for it, FLUX.2 klein among them, are not checked for licence, browser size or anime quality.
- **Style and character packs the studio hosts**, picked from a list, are what [visitor LoRA files](../../rejected/image-studio/visitor-loras/design.md) waits on.
