import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  dts: true,
  clean: true,
  unbundle: true,
  external: [
    "react",
    "react-dom",
    "react/jsx-runtime",
    /^@base-ui\/react(\/.*)?$/,
    "lucide-react",
    "react-day-picker",
    /^date-fns(\/.*)?$/,
  ],
});
