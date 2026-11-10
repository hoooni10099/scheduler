import type { TestingLibraryMatchers } from "@testing-library/jest-dom/matchers";

// Written by hand, instead of relying on @testing-library/jest-dom/vitest's
// own `declare module "vitest"`: that file lives in the hoisted root
// node_modules, where its own `import "vitest"` doesn't resolve to this
// workspace's web/node_modules/vitest, so its augmentation silently never
// attaches to the `vitest` module TypeScript actually uses here.
declare module "vitest" {
  interface Assertion<T = unknown> extends TestingLibraryMatchers<unknown, T> {}
  interface AsymmetricMatchersContaining extends TestingLibraryMatchers<unknown, unknown> {}
}
