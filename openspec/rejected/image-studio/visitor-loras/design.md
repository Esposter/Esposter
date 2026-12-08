# Visitor LoRA files not taken

Image Studio reading a `.safetensors` LoRA the visitor brings, mapping it onto the denoiser's slots on the device and combining it with the others, so a prompt can be restyled by a file of the visitor's own choosing.

## Why not

The page's point is that nothing is asked of its visitor: one prompt, one button, and an image. A LoRA asks them first to find a file somewhere, bring it, and understand what a rank, a strength or a skipped key means, and each of those steps is where a visitor stops. The feature also carried a converter step that wrote a slot list, a combination that truncates a sum of ranks, and a worker path of its own, all to serve files the page never checks or vouches for. It was built, and then removed together, rather than kept beside the simple page.

**Revisit when:** the page can offer LoRAs it hosts and licenses itself, picked by the visitor from a list rather than brought as files.
