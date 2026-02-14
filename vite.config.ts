import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        "json-mode": resolve(__dirname, "examples/json-mode.html"),
        "json-schema": resolve(__dirname, "examples/json-schema.html"),
        "ebnf-grammar": resolve(__dirname, "examples/ebnf-grammar.html"),
      },
    },
  },
  server: {
    headers: {
      "Cross-Origin-Opener-Policy": "same-origin",
      "Cross-Origin-Embedder-Policy": "require-corp",
    },
  },
});
