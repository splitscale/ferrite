import Link from 'next/link';
import { basePath, blocksRoute } from '@/lib/shared';
import type { Block } from '@/lib/types/blocks';

const THUMBNAIL_CLASS = 'aspect-video w-full border-b border-border object-cover object-top';

export function BlockCard({ block: { name, title, description } }: { block: Block }) {
  const thumbnail = `${basePath}${blocksRoute}/${name}`;
  return (
    <Link
      href={`${blocksRoute}/${name}`}
      className="group overflow-hidden rounded-sm border border-border-strong bg-surface-raised outline-none transition-colors duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)] hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus"
    >
      <img src={`${thumbnail}-light.webp`} alt="" loading="lazy" className={`${THUMBNAIL_CLASS} dark:hidden`} />
      <img src={`${thumbnail}-dark.webp`} alt="" loading="lazy" className={`${THUMBNAIL_CLASS} hidden dark:block`} />
      <div className="p-3">
        <h3 className="text-body-lg font-medium">{title}</h3>
        <p className="text-body text-fg-muted">{description}</p>
      </div>
    </Link>
  );
}
