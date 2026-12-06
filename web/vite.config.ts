import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vitest/config";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5174,
  },
  build: {
    // Vite 8 builds with Rolldown; manual chunking is `output.codeSplitting`
    // instead of Rollup's `output.manualChunks`. Splits the two biggest
    // dependencies (FullCalendar, Firebase) into their own chunks so the
    // main bundle stays under the 500kB warning threshold.
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "fullcalendar", test: /node_modules[\\/]@fullcalendar/ },
            { name: "firebase-firestore", test: /node_modules[\\/]@firebase[\\/]firestore/ },
            { name: "firebase-auth", test: /node_modules[\\/]@firebase[\\/]auth/ },
            { name: "firebase", test: /node_modules[\\/](@firebase|firebase)[\\/]/ },
          ],
        },
      },
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    globals: true,
    exclude: ["**/node_modules/**", "**/dist/**", "**/*.rules.test.ts"],
  },
});
