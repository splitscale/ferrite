import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import { PackageInstall } from '@/components/package-install';
import { RegistryAdd } from '@/components/registry-add';
import { packagesFor, registryItemUrl, type InstallPackage } from '@/lib/helpers/install-commands';

export interface InstallTabsProps {
  item: string;
  pkg?: InstallPackage;
}

export function InstallTabs({ item, pkg = 'components' }: InstallTabsProps) {
  return (
    <Tabs items={['Package', 'CLI']} className="not-prose">
      <Tab value="Package">
        <PackageInstall packages={packagesFor(pkg)} />
      </Tab>
      <Tab value="CLI">
        <RegistryAdd target={registryItemUrl(item)} />
      </Tab>
    </Tabs>
  );
}
