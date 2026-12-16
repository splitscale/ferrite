import { registryUrl } from '@/lib/shared';

export const NPM_PACKAGES = {
  components: '@splitscale/ferrite',
  grid: '@splitscale/ferrite-grid',
} as const;

export type InstallPackage = keyof typeof NPM_PACKAGES;

export const TOKENS_PACKAGE = '@splitscale/ferrite-tokens';

export function packagesFor(pkg: InstallPackage): readonly string[] {
  return [NPM_PACKAGES[pkg], TOKENS_PACKAGE];
}

export function registryInstallCommand(item: string): string {
  return `bun x shadcn@latest add ${registryUrl}/${item}.json`;
}
