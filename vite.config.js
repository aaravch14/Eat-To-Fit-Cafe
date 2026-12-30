import { defineConfig } from "vite";
export default defineConfig({
  base: "./",
  build: {
    assetsInlineLimit: process.env.PORTABLE ? 1000000 : 4096,
    cssCodeSplit: false,
  },
});
