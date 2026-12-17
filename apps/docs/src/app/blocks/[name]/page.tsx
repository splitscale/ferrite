import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronLeft, Maximize } from 'lucide-react';
import { Button, Tabs, TabsContent, TabsList, TabsTrigger } from '@splitscale/ferrite';
import { BlockCode } from '@/components/blocks/block-code';
import { BlockFrame } from '@/components/blocks/block-frame';
import { RegistryInstall } from '@/components/registry-install';
import { blockParams, findBlock, readBlockFiles } from '@/lib/helpers/blocks';
import { blocksRoute, viewRoute } from '@/lib/shared';

export const dynamicParams = false;

export function generateStaticParams() {
  return blockParams();
}

export async function generateMetadata({ params }: PageProps<'/blocks/[name]'>): Promise<Metadata> {
  const block = findBlock((await params).name);
  return { title: block?.title, description: block?.description };
}

export default async function BlockPage({ params }: PageProps<'/blocks/[name]'>) {
  const block = findBlock((await params).name);
  if (!block) notFound();
  const files = await readBlockFiles(block.name);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 py-8">
      <div>
        <Link href={blocksRoute} className="inline-flex items-center gap-1 text-body text-fg-muted hover:text-fg">
          <ChevronLeft className="size-3.5" />
          All blocks
        </Link>
        <h1 className="mt-2 text-heading font-semibold">{block.title}</h1>
        <p className="mt-1 text-body-lg text-fg-muted">{block.description}</p>
      </div>
      <Tabs defaultValue="preview">
        <div className="flex items-end justify-between gap-2">
          <TabsList className="flex-1">
            <TabsTrigger value="preview">Preview</TabsTrigger>
            <TabsTrigger value="code">Code</TabsTrigger>
          </TabsList>
          <Button
            size="icon"
            variant="ghost"
            nativeButton={false}
            render={<Link href={`${viewRoute}/${block.name}`} target="_blank" aria-label="Open in a new tab" />}
          >
            <Maximize />
          </Button>
        </div>
        <TabsContent value="preview" keepMounted className="data-[hidden]:hidden">
          <BlockFrame block={block} />
        </TabsContent>
        <TabsContent value="code">
          <BlockCode files={files} />
        </TabsContent>
      </Tabs>
      <section>
        <h2 className="text-title font-medium">Installation</h2>
        <RegistryInstall item={block.name} />
      </section>
    </main>
  );
}
