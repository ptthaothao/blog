import { fileURLToPath } from "node:url";

import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./", import.meta.url)) } },
  test: {
    // Hook tests run on node:test; worktrees are full copies of the repo.
    exclude: [...configDefaults.exclude, ".claude/**"],
    // Shiki loads its grammars on first use, which takes a few seconds.
    testTimeout: 20_000,
  },
});
