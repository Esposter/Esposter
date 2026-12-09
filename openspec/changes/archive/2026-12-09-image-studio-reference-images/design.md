# Image Studio reference images

## Decisions

- **A technique is taken only if it is established, small and one control in the panel.** It comes from a published method or a maintained open-source library, it extends the pipeline without a mechanism of the studio's own, and its setting is one field among the panel's. Rejected: building a technique from its paper where nothing maintained does it, and a reference input that needs a screen of its own to set up.
- **Starting from a picture comes first**, by SDEdit (Meng et al., 2021). The picture is encoded, noised part of the way and denoised from there, so it needs only the autoencoder's encoder and the later part of the schedule, on any diffusion model. Rejected: starting with an adapter trained to read references, which needs one to exist for the studio's base, and none does ([further references](#further-references)).
- **The strength is the schedule's noise level, not a step count.** The picture is noised to the strength and the steps start at the first step whose noise level is at or under it, so the strength means the same share of the picture at any step count. The reason and the table are in the [generation design](../../../specs/image-studio/generation/design.md#starting-from-a-picture).
- **Repainting a marked area is deferred**, since it needs a mask editor and a latent blend the studio does not have. Its idea and revisit trigger are in [repaint a marked area](../../../deferred/image-studio/repaint-marked-area/design.md).
- **Everything stays in the browser**, as [server generation](../../../rejected/image-studio/server-generation/design.md) records.

## Further references

A reference model fits the studio only if three gates pass on its own sources. It works beside Neta Lumina or could replace it for the purpose. Its licence lets a public free website host it. It runs in a browser on WebGPU within the about 9 GiB of graphics memory the page already needs at 512 px. A figure marked as the vendor's is the model card's claim, not a measurement here, and a claim marked unverified was not read from a primary page.

**Neta Lumina has no reference model.** Its card names Lumina-Image 2.0 as the base and Apache-2.0 as the licence, and lists no control model; its roadmap names OminiControl as work not yet released. A search snippet attributed the Fair AI Public License to a third-party mirror; that is unverified, and the card governs. The Hub lists thirteen adapters on the Lumina-Image 2.0 base, all LoRAs with no ControlNet or IP-Adapter tag, and diffusers documents only the text-to-image Lumina2 pipeline. Nothing meets the first gate for the current base.

**Multi-reference and control models that fail a gate:**

- **OminiControl** — its Hub card names neither a licence nor a base. Search results describe its repository as FLUX-based, which is unverified. Fails the licence gate until its licence is read.
- **UNO** — tagged Apache-2.0, but its own disclaimer says the models are under CC BY-NC 4.0, and it is built on FLUX.1-dev, whose card names the FLUX.1 [dev] Non-Commercial License. Fails the licence gate.
- **FLUX.2 klein 4B** — Apache-2.0 and multi-reference. Its card gives about 13 GB of VRAM. Fails the memory gate. Its 9B sibling is under a non-commercial licence.
- **OmniGen2** — Apache-2.0 and multi-image in-context input. Its card gives about 17 GB of VRAM native; offloading halves that but is not a browser path. Fails the memory gate.
- **Qwen-Image-Edit-2509** — Apache-2.0 and multi-image editing, with 20 billion parameters and no memory figure. Its card does not describe it as anime-capable. Fails the memory gate.
- **Z-Image-Turbo with its Fun ControlNet Union** — Apache-2.0 tags, with Canny, HED, Depth, Pose and MLSD controls. Turbo is a 6-billion-parameter photorealistic model that its card says fits in 16 GB, and it does not claim anime. Fails the memory and anime gates.

**The SDXL family can replace the base but cannot run beside it.** Both adapters below read an SDXL UNet, so adopting either means choosing an SDXL base in place of Neta Lumina.

- **IP-Adapter** — Apache-2.0 tag, with SD 1.5 and SDXL 1.0 adapters that take the reference as an image prompt. Memory unmeasured.
- **xinsir ControlNet Union for SDXL** — Apache-2.0 tag, with 12 control types including AnimeLineart, OpenPose and Canny. Memory unmeasured.
- **SDXL 1.0's licence** (CreativeML Open RAIL++-M) allows hosting as a service without charge, and requires its use restrictions to be written into each user's agreement. Its card's "research purposes only" line in Direct Use conflicts with that grant, and the licence file governs.
- **Anime SDXL bases.** NoobAI-XL is tagged fair-ai-public-license-1.0-sd. That licence prohibits some uses, and training or combining a model counts as modifying it; a modified model that users reach over a network must give them a way to receive its source, which would reach the studio's own converted build. That reading is ours, not a lawyer's. Illustrious-XL v0.1 carries the same tag, and a search summary of its card says it asks users to avoid monetised use. Its repository refused the fetch (HTTP 401), so its licence text was not read. Neither base is cleared.

**Recommendation: none yet.** No candidate passes all three gates on the sources read. The nearest route is an SDXL-family base with IP-Adapter and the Union ControlNet, which could replace Neta Lumina for reference work once a base a public site may host is chosen and its browser memory at 512 px is measured. Until then, the start-from-a-picture and repaint decisions stand without any adapter, and pose, line-art and character references wait.

Several references at once are answered above, and the remaining open question is the one below.

## Open questions

- **Style and character packs the studio hosts**, picked from a list, are what [visitor LoRA files](../../../rejected/image-studio/visitor-loras/design.md) waits on.

## Sources

- [Neta Lumina](https://huggingface.co/neta-art/Neta-Lumina) — the model card: Apache-2.0, Lumina-Image 2.0 base, no control model, the roadmap's OminiControl mention.
- [Lumina-Image 2.0 adapters](https://huggingface.co/api/models?filter=base_model:adapter:Alpha-VLLM/Lumina-Image-2.0&limit=50) — the Hub's adapter list on the base: thirteen, none ControlNet or IP-Adapter.
- [diffusers Lumina2 pipeline](https://huggingface.co/docs/diffusers/main/en/api/pipelines/lumina2) — documents Lumina2Pipeline only.
- [OminiControl](https://huggingface.co/Yuanshi/OminiControl) — the Hub card, which names no licence or base.
- [UNO](https://huggingface.co/bytedance-research/UNO) — the model card, its disclaimer and its FLUX.1-dev base.
- [FLUX.1-dev](https://huggingface.co/black-forest-labs/FLUX.1-dev) — the non-commercial licence the base carries.
- [FLUX.2 klein 4B](https://huggingface.co/black-forest-labs/FLUX.2-klein-4B) — Apache-2.0, multi-reference, about 13 GB of VRAM; its 9B variant's non-commercial licence.
- [OmniGen2](https://huggingface.co/OmniGen2/OmniGen2) — Apache-2.0, multi-image input, about 17 GB of VRAM native.
- [Qwen-Image-Edit-2509](https://huggingface.co/Qwen/Qwen-Image-Edit-2509) — Apache-2.0, 20 billion parameters, multi-image editing.
- [Z-Image-Turbo](https://huggingface.co/Tongyi-MAI/Z-Image-Turbo) — Apache-2.0, 6 billion parameters, photorealistic, fits 16 GB.
- [Z-Image-Turbo Fun ControlNet Union](https://huggingface.co/alibaba-pai/Z-Image-Turbo-Fun-Controlnet-Union) — Apache-2.0 tag, five control types.
- [IP-Adapter](https://huggingface.co/h94/IP-Adapter) — Apache-2.0 tag, SD 1.5 and SDXL 1.0 adapters.
- [SDXL base 1.0](https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0) and its [licence file](https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0/blob/main/LICENSE.md) — CreativeML Open RAIL++-M, hosting and use restrictions.
- [xinsir ControlNet Union for SDXL](https://huggingface.co/xinsir/controlnet-union-sdxl-1.0) — Apache-2.0 tag, 12 control types.
- [NoobAI-XL](https://huggingface.co/Laxhar/noobai-XL-1.1) — the fair-ai-public-license-1.0-sd tag, no commercial statement.
- [Fair AI Public License 1.0-SD](https://freedevproject.org/faipl-1.0-sd/) — the grant, the prohibited uses and the source obligation on modified or trained models.
- [Illustrious-XL v0.1](https://huggingface.co/OnomaAIResearch/Illustrious-XL-v0.1) — gated; the fetch was refused, so only its tag and the search summary of its card were read.
