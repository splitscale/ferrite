import type { BLOCKS } from '@/lib/constants/blocks';

export type Block = (typeof BLOCKS)[number];
export type BlockName = Block['name'];
export type BlockFile = { path: string; code: string };
