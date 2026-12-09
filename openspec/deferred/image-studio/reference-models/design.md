# Reference models for pose, line art and characters

The studio can start an image from a picture the visitor gives, and it cannot yet take a reference that says more than a starting point: a pose, a line drawing to follow, or a character to keep across images. Those need a reference model that a public free website may host, runs in a browser beside the studio's own model, and fits the graphics memory the page already needs.

## Why deferred

No candidate passes all three gates on the sources read. A model is taken only if its licence lets a public free site host it, it works beside Neta Lumina or could replace it for the purpose, and it runs in a browser on WebGPU within about 9 GiB of graphics memory at 512 px. A figure marked as a vendor's is the model card's claim, not a measurement.

- **Neta Lumina has no reference model.** Its card names Lumina-Image 2.0 as the base and Apache-2.0 as the licence, and lists no control model. The Hub lists thirteen adapters on that base, all LoRAs with no ControlNet or IP-Adapter tag. Nothing meets the first gate for the current base.
- **Multi-reference and control models that fail a gate.** OminiControl's licence is unread. UNO is built on FLUX.1-dev, under a non-commercial licence. FLUX.2 klein 4B needs about 13 GB of VRAM, OmniGen2 about 17 GB, and Qwen-Image-Edit-2509 has no memory figure and is not anime-capable. Z-Image-Turbo with its Fun ControlNet Union fits 16 GB but is photorealistic and does not claim anime.
- **The SDXL family can replace the base but cannot run beside it.** IP-Adapter and the xinsir ControlNet Union for SDXL both read an SDXL UNet, so either one means choosing an SDXL base in place of Neta Lumina. Their browser memory is unmeasured.
- **SDXL 1.0's licence** (CreativeML Open RAIL++-M) allows hosting as a service without charge and requires its use restrictions in each user's agreement. Its "research purposes only" line conflicts with that grant, and the licence file governs.
- **Anime SDXL bases** are not cleared. NoobAI-XL is tagged fair-ai-public-license-1.0-sd, whose source obligation on a modified or trained model that users reach over a network would reach the studio's own converted build; that reading is ours, not a lawyer's. Illustrious-XL v0.1 carries the same tag, and its repository refused the fetch, so its licence text was not read.

## What it would be

The nearest route is an SDXL-family base with IP-Adapter and the Union ControlNet, which could replace Neta Lumina for reference work. It is built only once a base a public site may host is chosen and its browser memory at 512 px is measured. Until then, pose, line-art and character references wait, and the starting picture needs no adapter.

## Revisit when

A reference model passes all three gates on its own sources, or a base a public site may host is chosen for the studio and its memory at 512 px is measured. The style and character packs the studio hosts are a separate question, waiting on the [visitor LoRA files](../../../rejected/image-studio/visitor-loras/design.md) decision.

## Sources

- [Neta Lumina](https://huggingface.co/neta-art/Neta-Lumina) — the model card: Apache-2.0, Lumina-Image 2.0 base, no control model.
- [Lumina-Image 2.0 adapters](https://huggingface.co/api/models?filter=base_model:adapter:Alpha-VLLM/Lumina-Image-2.0&limit=50) — the Hub's adapter list on the base.
- [diffusers Lumina2 pipeline](https://huggingface.co/docs/diffusers/main/en/api/pipelines/lumina2) — documents the text-to-image pipeline only.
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
- [NoobAI-XL](https://huggingface.co/Laxhar/noobai-XL-1.1) — the fair-ai-public-license-1.0-sd tag.
- [Fair AI Public License 1.0-SD](https://freedevproject.org/faipl-1.0-sd/) — the grant, the prohibited uses and the source obligation.
- [Illustrious-XL v0.1](https://huggingface.co/OnomaAIResearch/Illustrious-XL-v0.1) — gated; only its tag and a search summary of its card were read.
