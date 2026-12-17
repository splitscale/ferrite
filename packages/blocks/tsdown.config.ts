import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  dts: true,
  clean: true,
  unbundle: true,
  external: ["react", "react-dom", "react/jsx-runtime", "@splitscale/ferrite", "@splitscale/ferrite-map", "lucide-react", "h3-js"],
});
