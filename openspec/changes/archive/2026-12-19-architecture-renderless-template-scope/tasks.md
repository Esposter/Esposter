## 1. Renderless pieces

- [x] 1.1 Add the renderless exemption shape to the lint-directives design beside the three existing shapes, with the alternatives the design rejects. Name `vite/vueOptions.ts` as the home of the fourth shape and `oxlint.config.ts` as the home of the other three. Verify that strict OpenSpec validation passes and the design names both configs.
- [x] 1.2 Add a workspace test that detects missing and stale exemptions. The test reported both paths when an empty component in the list was temporarily replaced with a rendering component. It passed after restoring the entry.
- [x] 1.3 Enable `vue/valid-template-root` by default in `vite/vueOptions.ts` and add a single override that names the renderless paths and their shared reason. The root `vp run lint` passed.
- [x] 1.4 Verify the configured rule against disposable fixtures. Vize reported the unlisted empty template under `vue/valid-template-root` and accepted the valid Vue 3 fragment. Both fixtures were kept outside the checkout.
