import { readFileSync } from "node:fs";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { afterAll, beforeAll, describe, it } from "vitest";

// Requires the Firestore emulator running locally: `npm run test:rules`
// starts it automatically via `firebase emulators:exec`.
let testEnv: RulesTestEnvironment;

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: "schedule-app-dev",
    firestore: {
      rules: readFileSync("firestore.rules", "utf8"),
      host: "127.0.0.1",
      port: 8080,
    },
  });
});

afterAll(async () => {
  await testEnv.cleanup();
});

describe("firestore.rules", () => {
  it("lets a signed-in user read and write their own documents", async () => {
    const alice = testEnv.authenticatedContext("alice").firestore();
    await assertSucceeds(alice.doc("users/alice/events/e1").set({ title: "team meeting" }));
    await assertSucceeds(alice.doc("users/alice/events/e1").get());
    await assertSucceeds(alice.doc("users/alice").set({ timezone: "Asia/Seoul" }));
  });

  it("denies a signed-in user reading or writing another uid's documents", async () => {
    const alice = testEnv.authenticatedContext("alice").firestore();
    await assertFails(alice.doc("users/bob/events/e1").set({ title: "nope" }));
    await assertFails(alice.doc("users/bob/events/e1").get());
  });

  it("denies all access to an unauthenticated client", async () => {
    const anon = testEnv.unauthenticatedContext().firestore();
    await assertFails(anon.doc("users/alice/events/e1").get());
    await assertFails(anon.doc("users/alice/events/e1").set({ title: "nope" }));
  });

  it("denies access to any collection outside users/{uid}, e.g. kakaoTokens", async () => {
    const alice = testEnv.authenticatedContext("alice").firestore();
    await assertFails(alice.doc("kakaoTokens/alice").get());
    await assertFails(alice.doc("kakaoTokens/alice").set({ accessToken: "x" }));
  });
});
