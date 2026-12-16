import { mkdir, readdir, rm } from "node:fs/promises";
import { basename, dirname, join } from "node:path";

const ROOT = join(import.meta.dir, "..");
const REGISTRY_NAME = "ferrite";
const REGISTRY_NAMESPACE = "@ferrite";
const REGISTRY_HOMEPAGE = process.env.FERRITE_REGISTRY_HOMEPAGE ?? "https://github.com/splitscale/ferrite";
const OUTPUT_DIR = join(ROOT, "registry", REGISTRY_NAME);
const PEER_PACKAGES = new Set(["react", "react-dom"]);
const SOURCE_EXTENSION = /\.tsx?$/;
const TEST_FILE = /\.test\.tsx?$/;
const IMPORT_SPECIFIER = /from\s+["']([^"']+)["']/g;
const LOCAL_ALIAS = "@/";
const REGISTRY_ALIAS = `@/registry/${REGISTRY_NAME}`;
const REACT_ALIASES: AliasRewrites = [
  [/(["'])@\/components\//g, `$1${REGISTRY_ALIAS}/ui/`],
  [/(["'])@\/lib\//g, `$1${REGISTRY_ALIAS}/lib/`],
];
const GRID_ALIASES: AliasRewrites = [[/(["'])@\/(?!registry\/)/g, `$1${REGISTRY_ALIAS}/ui/`]];

const REACT_DIR = join(ROOT, "packages", "react", "src");
const GRID_DIR = join(ROOT, "packages", "grid", "src");
const TOKENS_FILE = join(ROOT, "packages", "tokens", "src", "ferrite.css");

type AliasRewrites = ReadonlyArray<readonly [RegExp, string]>;

type ItemType = "registry:ui" | "registry:lib" | "registry:file";

interface RegistryFile {
  readonly path: string;
  readonly type: ItemType;
  readonly target?: string;
}

interface RegistryItem {
  readonly name: string;
  readonly type: ItemType;
  readonly title: string;
  readonly dependencies?: readonly string[];
  readonly registryDependencies?: readonly string[];
  readonly files: readonly RegistryFile[];
  readonly docs?: string;
}

interface SourceUnit {
  readonly name: string;
  readonly type: ItemType;
  readonly sourceFiles: readonly string[];
  readonly outputSubdir: string;
  readonly aliases: AliasRewrites;
}

const versions = await collectDependencyVersions();
await rm(OUTPUT_DIR, { recursive: true, force: true });

const units = [...(await libUnits()), ...(await componentUnits()), await gridUnit()];
const items = [await tokensItem(), ...(await Promise.all(units.map(buildItem)))];

await Bun.write(
  join(ROOT, "registry.json"),
  `${JSON.stringify(
    { $schema: "https://ui.shadcn.com/schema/registry.json", name: REGISTRY_NAME, homepage: REGISTRY_HOMEPAGE, items },
    null,
    2,
  )}\n`,
);

console.log(`registry.json: ${items.length} items`);

async function collectDependencyVersions(): Promise<ReadonlyMap<string, string>> {
  const manifests = await Promise.all(
    ["react", "grid"].map((pkg) => Bun.file(join(ROOT, "packages", pkg, "package.json")).json()),
  );
  return new Map(manifests.flatMap((manifest) => Object.entries<string>(manifest.dependencies ?? {})));
}

async function listSources(dir: string): Promise<string[]> {
  const entries = await readdir(dir);
  return entries.filter((entry) => SOURCE_EXTENSION.test(entry) && !TEST_FILE.test(entry)).map((entry) => join(dir, entry));
}

function stripExtension(file: string): string {
  return basename(file).replace(SOURCE_EXTENSION, "");
}

function titleCase(name: string): string {
  return name
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

async function libUnits(): Promise<SourceUnit[]> {
  const files = await listSources(join(REACT_DIR, "lib"));
  return files.map((file) => ({ name: stripExtension(file), type: "registry:lib", sourceFiles: [file], outputSubdir: "lib", aliases: REACT_ALIASES }));
}

async function componentUnits(): Promise<SourceUnit[]> {
  const files = await listSources(join(REACT_DIR, "components"));
  return files.map((file) => ({ name: stripExtension(file), type: "registry:ui", sourceFiles: [file], outputSubdir: "ui", aliases: REACT_ALIASES }));
}

async function gridUnit(): Promise<SourceUnit> {
  const files = await listSources(GRID_DIR);
  const sourceFiles = files.filter((file) => stripExtension(file) !== "index");
  return { name: "data-grid", type: "registry:ui", sourceFiles, outputSubdir: "ui", aliases: GRID_ALIASES };
}

async function tokensItem(): Promise<RegistryItem> {
  const outputPath = join(OUTPUT_DIR, "styles", "ferrite.css");
  await writeOutput(outputPath, await Bun.file(TOKENS_FILE).text());
  return {
    name: "tokens",
    type: "registry:file",
    title: "Ferrite Tokens",
    files: [{ path: relativeToRoot(outputPath), type: "registry:file", target: "~/styles/ferrite.css" }],
    docs: 'Import the tokens after Tailwind in your global CSS: @import "tailwindcss"; @import "./styles/ferrite.css";',
  };
}

async function buildItem(unit: SourceUnit): Promise<RegistryItem> {
  const sources = await Promise.all(unit.sourceFiles.map((file) => Bun.file(file).text()));
  const ownNames = new Set(unit.sourceFiles.map(stripExtension));
  const specifiers = sources.flatMap(importSpecifiers);
  const files = await Promise.all(
    unit.sourceFiles.map((file, index) => writeUnitFile({ unit, file, source: sources[index] ?? "" })),
  );
  return {
    name: unit.name,
    type: unit.type,
    title: titleCase(unit.name),
    dependencies: npmDependencies(specifiers),
    registryDependencies: registryDependencies({ specifiers, ownNames }),
    files,
  };
}

async function writeUnitFile({ unit, file, source }: { unit: SourceUnit; file: string; source: string }): Promise<RegistryFile> {
  const outputPath = join(OUTPUT_DIR, unit.outputSubdir, basename(file));
  await writeOutput(outputPath, rewriteAliases({ source, aliases: unit.aliases }));
  return { path: relativeToRoot(outputPath), type: unit.type };
}

function importSpecifiers(source: string): string[] {
  return [...source.matchAll(IMPORT_SPECIFIER)].map((match) => match[1] ?? "");
}

function rewriteAliases({ source, aliases }: { source: string; aliases: AliasRewrites }): string {
  return aliases.reduce((rewritten, [pattern, replacement]) => rewritten.replace(pattern, replacement), source);
}

function packageRoot(specifier: string): string {
  const segments = specifier.split("/");
  const rootSegmentCount = specifier.startsWith("@") ? 2 : 1;
  return segments.slice(0, rootSegmentCount).join("/");
}

function isBareSpecifier(specifier: string): boolean {
  return !specifier.startsWith(LOCAL_ALIAS);
}

function npmDependencies(specifiers: readonly string[]): string[] {
  const roots = new Set(specifiers.filter(isBareSpecifier).map(packageRoot));
  return [...roots]
    .filter((root) => !PEER_PACKAGES.has(root))
    .map((root) => `${root}@${versions.get(root) ?? "latest"}`)
    .sort();
}

function registryDependencies({ specifiers, ownNames }: { specifiers: readonly string[]; ownNames: ReadonlySet<string> }): string[] {
  const localNames = specifiers
    .filter((specifier) => !isBareSpecifier(specifier))
    .map((specifier) => basename(specifier))
    .filter((name) => !ownNames.has(name));
  return [...new Set(["tokens", ...localNames])].map((name) => `${REGISTRY_NAMESPACE}/${name}`).sort();
}

function relativeToRoot(path: string): string {
  return path.slice(ROOT.length + 1);
}

async function writeOutput(path: string, contents: string): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await Bun.write(path, contents);
}
