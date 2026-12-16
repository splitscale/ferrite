import { PackageManagerTabs } from '@/components/package-manager-tabs';
import { packageInstallCommands } from '@/lib/helpers/package-managers';

export interface PackageInstallProps {
  packages: readonly string[];
}

export function PackageInstall({ packages }: PackageInstallProps) {
  return <PackageManagerTabs commands={packageInstallCommands(packages)} />;
}
