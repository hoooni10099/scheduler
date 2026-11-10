import { defineConfig } from "vitest/config";

// Separate config for Firestore security-rules tests: these need a real
// node environment and a running Firestore emulator, and are much slower
// than the rest of the unit tests, so they're kept out of `npm test`.
export default defineConfig({
  test: {
    environment: "node",
    include: ["**/*.rules.test.ts"],
    testTimeout: 20_000,
    hookTimeout: 20_000,
  },
});
