import node from "@astrojs/node";
import autoprefixer from "autoprefixer";
import { defineConfig } from "astro/config";
import tailwindcss from "tailwindcss";

export default defineConfig({
  output: "server",
  adapter: node({ mode: "standalone" }),
  vite: {
    css: {
      postcss: {
        plugins: [tailwindcss(), autoprefixer()],
      },
    },
  },
});
