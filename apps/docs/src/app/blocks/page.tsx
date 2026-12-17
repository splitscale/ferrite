import type { Metadata } from 'next';
import { BlockCard } from '@/components/blocks/block-card';
import { BLOCK_CATEGORIES, BLOCKS } from '@/lib/constants/blocks';

export const metadata: Metadata = {
  title: 'Blocks',
  description: 'Complete map screens built from Ferrite components.',
};

export default function BlocksPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-4 py-10">
      <div>
        <h1 className="text-heading font-semibold">Blocks</h1>
        <p className="mt-1 text-body-lg text-fg-muted">
          Complete map screens built from Ferrite components. Copy one into your app and swap in your data.
        </p>
      </div>
      {BLOCK_CATEGORIES.map((category) => (
        <section key={category} aria-labelledby={category} className="flex flex-col gap-3">
          <h2 id={category} className="text-title font-medium">
            {category}
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {BLOCKS.filter((block) => block.category === category).map((block) => (
              <BlockCard key={block.name} block={block} />
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
