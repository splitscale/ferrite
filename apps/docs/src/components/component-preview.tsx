import type { ReactNode } from 'react';
import { ServerCodeBlock } from 'fumadocs-ui/components/codeblock.rsc';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import { cn } from '@splitscale/ferrite';
import { readDemoSource } from '@/lib/helpers/demo-source';

export interface ComponentPreviewProps {
  name: string;
  children: ReactNode;
  align?: 'center' | 'start';
  className?: string;
}

export async function ComponentPreview({ name, children, align = 'center', className }: ComponentPreviewProps) {
  const code = await readDemoSource(name);
  return (
    <Tabs items={['Preview', 'Code']} className="not-prose">
      <Tab value="Preview">
        <div
          className={cn(
            'flex min-h-48 w-full flex-wrap gap-[var(--frte-gap)] bg-surface p-6 text-body text-fg',
            align === 'center' ? 'items-center justify-center' : 'items-start justify-start',
            className,
          )}
        >
          {children}
        </div>
      </Tab>
      <Tab value="Code">
        <ServerCodeBlock lang="tsx" code={code} />
      </Tab>
    </Tabs>
  );
}
