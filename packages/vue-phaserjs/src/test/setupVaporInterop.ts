import { config } from "@vue/test-utils";
import { vaporInteropPlugin } from "vue";

// The package compiles its components with Vapor, and a suite mounts them inside a virtual-DOM tree, which renders a
// Vapor child only with the interop plugin installed
// @TODO: https://github.com/vuejs/test-utils/pull/3065 — drop the install once no suite mounts a Vapor component
config.global.plugins.push(vaporInteropPlugin);
