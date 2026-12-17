import { ServerCodeBlock } from 'fumadocs-ui/components/codeblock.rsc';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@splitscale/ferrite';
import type { BlockFile } from '@/lib/types/blocks';

export function BlockCode({ files }: { files: readonly BlockFile[] }) {
  return (
    <Tabs
      orientation="vertical"
      defaultValue={files[0]?.path}
      className="h-[720px] gap-0 overflow-hidden rounded-sm border border-border-strong bg-surface-raised"
    >
      <TabsList className="w-72 shrink-0 justify-start gap-0 overflow-y-auto py-1">
        {files.map(({ path }) => (
          <TabsTrigger key={path} value={path} title={path} className="shrink-0 font-mono text-body-sm">
            <span className="truncate">{path}</span>
          </TabsTrigger>
        ))}
      </TabsList>
      {files.map(({ path, code }) => (
        <TabsContent key={path} value={path} className="min-w-0 overflow-auto">
          <ServerCodeBlock
            lang={path.split('.').pop() ?? 'tsx'}
            code={code}
            codeblock={{ className: 'my-0 rounded-none border-0 shadow-none', viewportProps: { className: 'max-h-none' } }}
          />
        </TabsContent>
      ))}
    </Tabs>
  );
}
