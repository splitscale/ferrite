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

const SHADCN_RUNNERS: PackageManagerCommands = {
  pnpm: 'pnpm dlx shadcn@latest',
  npm: 'npx shadcn@latest',
  yarn: 'yarn shadcn@latest',
  bun: 'bunx --bun shadcn@latest',
};

export function shadcnAddCommands(target: string): PackageManagerCommands {
  return {
    pnpm: `${SHADCN_RUNNERS.pnpm} add ${target}`,
    npm: `${SHADCN_RUNNERS.npm} add ${target}`,
    yarn: `${SHADCN_RUNNERS.yarn} add ${target}`,
    bun: `${SHADCN_RUNNERS.bun} add ${target}`,
  };
}
