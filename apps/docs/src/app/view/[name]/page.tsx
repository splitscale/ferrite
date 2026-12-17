import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BlockView } from '@/components/blocks/block-view';
import { blockParams, findBlock } from '@/lib/helpers/blocks';

export const dynamicParams = false;

export function generateStaticParams() {
  return blockParams();
}

export async function generateMetadata({ params }: PageProps<'/view/[name]'>): Promise<Metadata> {
  return { title: findBlock((await params).name)?.title, robots: { index: false } };
}

export default async function ViewPage({ params }: PageProps<'/view/[name]'>) {
  const block = findBlock((await params).name);
  if (!block) notFound();
  return <BlockView name={block.name} />;
}
