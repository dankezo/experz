import { defineConfig } from "astro/config";
import react from "@astrojs/react";
export default defineConfig({
  integrations: [react()],
  site: process.env.SITE_URL || "https://dankezo.github.io",
  base: process.env.BASE_PATH || "/",
  devToolbar: { enabled: false },
});
