import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  dts: true,
  clean: true,
  unbundle: true,
  external: ["react", "react-dom", "react/jsx-runtime", /^@xyflow\//, "@splitscale/ferrite", "lucide-react"],
});
