import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const DEMOS_DIR = join(process.cwd(), 'src', 'demos');
const USE_CLIENT_DIRECTIVE = /^['"]use client['"];?\s*/;

export async function readDemoSource(name: string): Promise<string> {
  const source = await readFile(join(DEMOS_DIR, `${name}.tsx`), 'utf8');
  return source.replace(USE_CLIENT_DIRECTIVE, '').trimEnd();
}
