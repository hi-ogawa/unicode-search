import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite-plus";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  fmt: {
    printWidth: 80,
    experimentalSortPackageJson: true,
    experimentalSortImports: {
      newlinesBetween: false,
      partitionByNewline: true,
      groups: [["builtin"], ["external"]],
    },
  },
  staged: {
    "*": "vp fmt",
  },
});
