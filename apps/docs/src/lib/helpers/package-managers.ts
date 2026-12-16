export const PACKAGE_MANAGERS = ['pnpm', 'npm', 'yarn', 'bun'] as const;

export const PACKAGE_MANAGER_GROUP = 'package-manager';

export type PackageManager = (typeof PACKAGE_MANAGERS)[number];

export type PackageManagerCommands = Readonly<Record<PackageManager, string>>;

const ADD_VERBS: PackageManagerCommands = {
  pnpm: 'pnpm add',
  npm: 'npm install',
  yarn: 'yarn add',
  bun: 'bun add',
};

export function packageInstallCommands(packages: readonly string[]): PackageManagerCommands {
  const packageList = packages.join(' ');
  return {
    pnpm: `${ADD_VERBS.pnpm} ${packageList}`,
    npm: `${ADD_VERBS.npm} ${packageList}`,
    yarn: `${ADD_VERBS.yarn} ${packageList}`,
    bun: `${ADD_VERBS.bun} ${packageList}`,
  };
}
