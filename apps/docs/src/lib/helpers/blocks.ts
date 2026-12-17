import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { BLOCKS } from '@/lib/constants/blocks';
import type { Block, BlockFile, BlockName } from '@/lib/types/blocks';

const SOURCE_DIR = join(process.cwd(), '..', '..', 'packages', 'blocks', 'src');
const LOCAL_IMPORT = /from "@\/([^"]+)"/g;
const ENTRY_FOLDER = 'components';

export function findBlock(name: string): Block | undefined {
  return BLOCKS.find((block) => block.name === name);
}

export function blockParams(): { name: BlockName }[] {
  return BLOCKS.map(({ name }) => ({ name }));
}

async function readSource({ path, files }: { path: string; files: ReadonlySet<string> }): Promise<BlockFile & { imports: string[] }> {
  const code = await readFile(join(SOURCE_DIR, path), 'utf8');
  const imports = [...code.matchAll(LOCAL_IMPORT)]
    .map(([, module]) => [`${module}.tsx`, `${module}.ts`].find((candidate) => files.has(candidate)))
    .filter((candidate) => candidate !== undefined);
  return { path, code: code.trimEnd(), imports };
}

export async function readBlockFiles(name: BlockName): Promise<BlockFile[]> {
  const files = new Set(await readdir(SOURCE_DIR, { recursive: true }));
  const found = new Map<string, BlockFile>();
  const queue = [`${ENTRY_FOLDER}/${name}.tsx`];
  for (const path of queue) {
    if (found.has(path)) continue;
    const { code, imports } = await readSource({ path, files });
    found.set(path, { path, code });
    queue.push(...imports);
  }
  return [...found.values()];
}
