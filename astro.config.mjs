// @ts-check
import { defineConfig } from "astro/config";

// GitHub Pages project sites are served from /<repo>. Local dev stays at /.
const deployed = process.env.GITHUB_ACTIONS === "true";

export default defineConfig({
  site: "https://tripcarroll.github.io",
  base: deployed ? "/learning" : "/",
  trailingSlash: "always",
  markdown: {
    shikiConfig: {
      themes: {
        light: "rose-pine-dawn",
        dark: "rose-pine-moon",
      },
      defaultColor: false,
    },
  },
});
