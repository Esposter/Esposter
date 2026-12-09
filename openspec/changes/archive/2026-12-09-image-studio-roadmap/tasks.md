# Roadmap

Open work only. What was decided against is in [deferred](../../../deferred/image-studio/); read it before adding an item.

## Next

- [x] 1.1 Find why the browser refuses a model download's last cache writes. In one scratch profile the first Download stored 472 of the model's 486 lock objects: the write for `denoiser-0027.bin` (16,775,424 bytes) was refused, leaving 14 objects (0.190 GiB) missing, though the profile's storage quota was not the limit. A second Download in the same profile stored the rest with no new write error, so the retry succeeded. Verify: a first Download in a fresh profile stores every lock object, or the refusal's cause is recorded and fixed.
