import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { defineConfig } from "vite";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  base: "/portfolioversion2/",
  build: {
    rollupOptions: {
      input: {
        main: resolve(root, "index.html"),
        blog: resolve(root, "blog/index.html"),
        "blog-javascript-hard-parts": resolve(
          root,
          "blog/javascript-hard-parts/index.html"
        ),
        "blog-ai-and-me": resolve(root, "blog/ai-and-me/index.html"),
      },
    },
  },
});
