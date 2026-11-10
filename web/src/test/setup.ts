import { expect } from "vitest";
import * as matchers from "@testing-library/jest-dom/matchers";

// Resolving the "vitest" import from here (inside web/) rather than through
// @testing-library/jest-dom/vitest's own bundled require('vitest') sidesteps
// a module-resolution mismatch in this npm-workspaces layout where that
// subpath ends up extending a different `expect` instance than the one
// test files actually import.
expect.extend(matchers);
