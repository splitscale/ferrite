import { registryUrl } from '@/lib/shared';

export const NPM_PACKAGES = {
  components: '@splitscale/ferrite',
  grid: '@splitscale/ferrite-grid',
} as const;

export type InstallPackage = keyof typeof NPM_PACKAGES;

export function npmInstallCommand(pkg: InstallPackage): string {
  return `bun add ${NPM_PACKAGES[pkg]} @splitscale/ferrite-tokens`;
}

export function registryInstallCommand(item: string): string {
  return `bun x shadcn@latest add ${registryUrl}/${item}.json`;
}
