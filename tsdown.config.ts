import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    index: "./src/index.ts",
    "cli/index": "./src/cli/index.ts",
  },
});
