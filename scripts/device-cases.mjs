import { build } from "vite";
await build({
  configFile: false,
  publicDir: false,
  build: {
    outDir: "android/app/src/androidTest/assets",
    emptyOutDir: false,
    lib: {
      entry: "tests/fixture-runner.ts",
      name: "GradeCases",
      formats: ["iife"],
      fileName: () => "cases.js",
    },
  },
});
