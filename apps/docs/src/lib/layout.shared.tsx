import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { appName, blocksRoute, docsRoute, gitConfig } from '@/lib/shared';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: appName,
    },
    links: [
      { text: 'Docs', url: docsRoute, active: 'nested-url' },
      { text: 'Blocks', url: blocksRoute, active: 'nested-url' },
    ],
    githubUrl: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
  };
}
