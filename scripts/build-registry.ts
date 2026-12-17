import { mkdir, readdir, rm } from "node:fs/promises";
import { dirname, join, relative } from "node:path";

const ROOT = join(import.meta.dir, "..");
const REGISTRY_NAME = "ferrite";
const REGISTRY_HOMEPAGE = process.env.FERRITE_REGISTRY_HOMEPAGE ?? "https://splitscale.github.io/ferrite";
const REGISTRY_URL = process.env.FERRITE_REGISTRY_URL ?? `${REGISTRY_HOMEPAGE}/r`;
const OUTPUT_DIR = join(ROOT, "registry", REGISTRY_NAME);
const SOURCE_PACKAGES = ["react", "grid", "flow", "map", "blocks", "viewer"] as const;
const COMPOSED_PACKAGES = new Set(["flow", "map", "blocks", "viewer"]);
const BLOCKS_PACKAGE = "blocks";
const BLOCK_MODULE = /^components\/[^/]+$/;
const LIBRARY_FOLDERS: Readonly<Record<string, string>> = {
  "@splitscale/ferrite": "react",
  "@splitscale/ferrite-map": "map",
};
const PEER_PACKAGES = new Set(["react", "react-dom"]);
const LOCAL_ALIAS = "@/";
const TOKENS_ITEM = "tokens";
const SOURCE_EXTENSION = /\.tsx?$/;
const IMPORT_SPECIFIER = /from\s+["']([^"']+)["']/g;
const LIBRARY_IMPORT = /import\s+(type\s+)?\{([^}]+)\}\s+from\s+["'](@splitscale\/ferrite(?:-map)?)["'];?/g;
const EXPORTED_DECLARATION = /export\s+(?:async\s+)?(?:function|const|interface|type)\s+(\w+)/g;
const EXPORT_LIST = /export\s+(?:type\s+)?\{([^}]+)\}/g;
const TOKENS_FILE = join(ROOT, "packages", "tokens", "src", "ferrite.css");
const TOKENS_DOCS = "Import styles/ferrite.css in your global CSS right after @import \"tailwindcss\";";

type ItemType = "registry:block" | "registry:component" | "registry:ui" | "registry:hook" | "registry:lib" | "registry:file";

interface FolderRule {
  readonly sourceFolder: string;
  readonly registryFolder: string;
  readonly type: ItemType;
}

const FOLDER_RULES: readonly FolderRule[] = [
  { sourceFolder: "components", registryFolder: "ui", type: "registry:ui" },
  { sourceFolder: "hooks", registryFolder: "hooks", type: "registry:hook" },
  { sourceFolder: "lib", registryFolder: "lib", type: "registry:lib" },
];

const COMPOSED_FOLDER_RULES: readonly FolderRule[] = [
  { sourceFolder: "components", registryFolder: "components", type: "registry:component" },
  { sourceFolder: "hooks", registryFolder: "hooks", type: "registry:hook" },
  { sourceFolder: "lib", registryFolder: "lib", type: "registry:lib" },
];

interface LibraryModule {
  readonly modulePath: string;
  readonly rules: readonly FolderRule[];
}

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

interface SourceFile {
  readonly absolutePath: string;
  readonly modulePath: string;
  readonly rule: FolderRule;
  readonly rules: readonly FolderRule[];
  readonly packageName: string;
  readonly dependencyVersions: ReadonlyMap<string, string>;
}

await rm(OUTPUT_DIR, { recursive: true, force: true });

const libraryModules = new Map(
  await Promise.all(
    Object.entries(LIBRARY_FOLDERS).map(async ([library, folder]) => [library, await collectLibraryModules(folder)] as const),
  ),
);
const sources = (await Promise.all(SOURCE_PACKAGES.map(collectPackageSources))).flat();
assertUniqueItemNames(sources);
const items = [await buildTokensItem(), ...(await Promise.all(sources.map(buildItem)))];

await Bun.write(
  join(ROOT, "registry.json"),
  `${JSON.stringify(
    { $schema: "https://ui.shadcn.com/schema/registry.json", name: REGISTRY_NAME, homepage: REGISTRY_HOMEPAGE, items },
    null,
    2,
  )}\n`,
);

console.log(`registry.json: ${items.length} items`);

async function collectLibraryModules(packageFolder: string): Promise<ReadonlyMap<string, LibraryModule>> {
  const libraryDir = join(ROOT, "packages", packageFolder, "src");
  const rules = folderRulesOf(packageFolder);
  const folders = await Promise.all(["lib", "hooks", "components"].map((folder) => listSourceFiles(join(libraryDir, folder))));
  const entries = await Promise.all(
    folders.flat().map(async (path) => {
      const libraryModule = { modulePath: relative(libraryDir, path).replace(SOURCE_EXTENSION, ""), rules };
      return exportedNames(await Bun.file(path).text()).map((name) => [name, libraryModule] as const);
    }),
  );
  return new Map(entries.flat());
}

function exportedNames(source: string): string[] {
  const declared = [...source.matchAll(EXPORTED_DECLARATION)].map((match) => match[1] ?? "");
  const listed = [...source.matchAll(EXPORT_LIST)].flatMap((match) => splitNames(match[1] ?? ""));
  return [...declared, ...listed];
}

function splitNames(list: string): string[] {
  return list
    .split(",")
    .map((name) => name.trim().replace(/^type\s+/, ""))
    .filter(Boolean);
}

function libraryModuleOf({ name, library }: { name: string; library: string }): LibraryModule {
  const libraryModule = libraryModules.get(library)?.get(name);
  if (!libraryModule) {
    throw new Error(`${name} is not exported by ${library}`);
  }
  return libraryModule;
}

function folderRulesOf(packageName: string): readonly FolderRule[] {
  return COMPOSED_PACKAGES.has(packageName) ? COMPOSED_FOLDER_RULES : FOLDER_RULES;
}

function splitImports(list: string): { name: string; isType: boolean }[] {
  return list
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => ({ name: item.replace(/^type\s+/, ""), isType: /^type\s/.test(item) }));
}

function libraryModulesIn(source: string): string[] {
  return [...source.matchAll(LIBRARY_IMPORT)].flatMap((match) =>
    splitNames(match[2] ?? "").map((name) => libraryModuleOf({ name, library: match[3] ?? "" }).modulePath),
  );
}

function expandLibraryImports(source: string): string {
  return source.replace(LIBRARY_IMPORT, (_, typeOnly: string | undefined, list: string, library: string) => {
    const namesByModule = Map.groupBy(splitImports(list), ({ name }) => libraryModuleOf({ name, library }));
    return [...namesByModule]
      .map(([libraryModule, names]) => {
        const imports = names.map(({ name, isType }) => (isType ? `type ${name}` : name)).join(", ");
        return `import ${typeOnly ? "type " : ""}{ ${imports} } from "${registryImportPath(libraryModule)}";`;
      })
      .join("\n");
  });
}

async function collectPackageSources(packageName: string): Promise<SourceFile[]> {
  const packageDir = join(ROOT, "packages", packageName);
  const manifest = await Bun.file(join(packageDir, "package.json")).json();
  const dependencyVersions = new Map(Object.entries<string>(manifest.dependencies ?? {}));
  const sourceDir = join(packageDir, "src");
  const rules = folderRulesOf(packageName);
  const perRule = await Promise.all(
    rules.map(async (rule) => {
      const files = await listSourceFiles(join(sourceDir, rule.sourceFolder));
      return files.map((absolutePath) => ({
        absolutePath,
        modulePath: relative(sourceDir, absolutePath).replace(SOURCE_EXTENSION, ""),
        rule,
        rules,
        packageName,
        dependencyVersions,
      }));
    }),
  );
  return perRule.flat();
}

async function listSourceFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true }).catch(() => []);
  return entries
    .filter((entry) => entry.isFile() && SOURCE_EXTENSION.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name));
}

function assertUniqueItemNames(files: readonly SourceFile[]): void {
  const names = files.map((file) => itemName(file.modulePath));
  const duplicates = names.filter((name, index) => names.indexOf(name) !== index);
  if (duplicates.length > 0) {
    throw new Error(`Duplicate registry item names: ${[...new Set(duplicates)].join(", ")}`);
  }
}

function itemName(modulePath: string): string {
  const [folder = "", ...rest] = modulePath.split("/");
  const isTopLevelFolder = FOLDER_RULES.some((rule) => rule.sourceFolder === folder);
  return (isTopLevelFolder ? rest : [folder, ...rest]).join("-");
}

function titleCase(name: string): string {
  return name
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

async function buildTokensItem(): Promise<RegistryItem> {
  const outputPath = join(OUTPUT_DIR, "styles", "ferrite.css");
  await writeOutput(outputPath, await Bun.file(TOKENS_FILE).text());
  return {
    name: TOKENS_ITEM,
    type: "registry:file",
    title: "Ferrite Tokens",
    files: [{ path: relative(ROOT, outputPath), type: "registry:file", target: "~/styles/ferrite.css" }],
    docs: TOKENS_DOCS,
  };
}

async function buildItem(file: SourceFile): Promise<RegistryItem> {
  const source = await Bun.file(file.absolutePath).text();
  const specifiers = importSpecifiers(source);
  const { rules } = file;
  const outputPath = join(OUTPUT_DIR, registryModulePath({ modulePath: file.modulePath, rules }) + extensionOf(file.absolutePath));
  await writeOutput(outputPath, expandLibraryImports(rewriteLocalImports({ source, rules })));
  const name = itemName(file.modulePath);
  return {
    name,
    type: isBlock(file) ? "registry:block" : file.rule.type,
    title: titleCase(name),
    dependencies: npmDependencies({ specifiers, versions: file.dependencyVersions }),
    registryDependencies: registryDependencies([
      ...specifiers,
      ...libraryModulesIn(source).map((modulePath) => `${LOCAL_ALIAS}${modulePath}`),
    ]),
    files: [{ path: relative(ROOT, outputPath), type: file.rule.type }],
  };
}

function isBlock({ packageName, modulePath }: SourceFile): boolean {
  return packageName === BLOCKS_PACKAGE && BLOCK_MODULE.test(modulePath);
}

function extensionOf(path: string): string {
  return path.match(SOURCE_EXTENSION)?.[0] ?? "";
}

interface ModuleLocation {
  readonly modulePath: string;
  readonly rules: readonly FolderRule[];
}

function registryImportPath(location: ModuleLocation): string {
  return `@/registry/${REGISTRY_NAME}/${registryModulePath(location)}`;
}

function registryModulePath({ modulePath, rules }: ModuleLocation): string {
  const rule = rules.find((candidate) => modulePath.startsWith(`${candidate.sourceFolder}/`));
  if (!rule) {
    throw new Error(`No registry folder rule for ${modulePath}`);
  }
  return `${rule.registryFolder}${modulePath.slice(rule.sourceFolder.length)}`;
}

function importSpecifiers(source: string): string[] {
  return [...source.matchAll(IMPORT_SPECIFIER)].map((match) => match[1] ?? "");
}

function isLocalSpecifier(specifier: string): boolean {
  return specifier.startsWith(LOCAL_ALIAS);
}

function rewriteLocalImports({ source, rules }: { source: string; rules: readonly FolderRule[] }): string {
  return source.replace(IMPORT_SPECIFIER, (statement, specifier: string) =>
    isLocalSpecifier(specifier)
      ? statement.replace(specifier, registryImportPath({ modulePath: specifier.slice(LOCAL_ALIAS.length), rules }))
      : statement,
  );
}

function packageRoot(specifier: string): string {
  const rootSegmentCount = specifier.startsWith("@") ? 2 : 1;
  return specifier.split("/").slice(0, rootSegmentCount).join("/");
}

function npmDependencies({ specifiers, versions }: { specifiers: readonly string[]; versions: ReadonlyMap<string, string> }): string[] {
  const roots = new Set(specifiers.filter((specifier) => !isLocalSpecifier(specifier)).map(packageRoot));
  return [...roots]
    .filter((root) => !PEER_PACKAGES.has(root) && !(root in LIBRARY_FOLDERS))
    .map((root) => (versions.has(`@types/${root}`) ? `@types/${root}` : root))
    .map((root) => `${root}@${versions.get(root) ?? "latest"}`)
    .sort();
}

function registryDependencies(specifiers: readonly string[]): string[] {
  const localNames = specifiers.filter(isLocalSpecifier).map((specifier) => itemName(specifier.slice(LOCAL_ALIAS.length)));
  return [...new Set([TOKENS_ITEM, ...localNames])].map((name) => `${REGISTRY_URL}/${name}.json`).sort();
}

async function writeOutput(path: string, contents: string): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await Bun.write(path, contents);
}
