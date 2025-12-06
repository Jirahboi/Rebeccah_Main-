// vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "./",
  plugins: [react()],
  assetsInclude: ["**/*.mp3", "**/*.wav", "**/*.jpg", "**/*.jpeg", "**/*.png", "**/*.svg"],
});

