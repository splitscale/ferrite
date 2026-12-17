import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  dts: true,
  clean: true,
  unbundle: true,
  external: ["react", "react-dom", "react/jsx-runtime", "maplibre-gl", "@splitscale/ferrite", "lucide-react"],
});
