import { basePath, viewRoute } from '@/lib/shared';
import type { Block } from '@/lib/types/blocks';

export function BlockFrame({ block: { name, title } }: { block: Block }) {
  return (
    <iframe
      src={`${basePath}${viewRoute}/${name}/`}
      title={title}
      allow="fullscreen; geolocation"
      className="h-[720px] w-full rounded-sm border border-border-strong bg-surface"
    />
  );
}
