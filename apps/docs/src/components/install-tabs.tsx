import { Tabs, TabsContent, TabsList, TabsTrigger } from '@splitscale/ferrite';
import { PackageInstall } from '@/components/package-install';
import { RegistryAdd } from '@/components/registry-add';
import { INSTALL_METHODS, packagesFor, registryItemUrl, type InstallPackage } from '@/lib/helpers/install-commands';

export interface InstallTabsProps {
  item: string;
  pkg?: InstallPackage;
}

export function InstallTabs({ item, pkg = 'components' }: InstallTabsProps) {
  return (
    <Tabs defaultValue={INSTALL_METHODS.package} className="not-prose">
      <TabsList>
        <TabsTrigger value={INSTALL_METHODS.package}>Package</TabsTrigger>
        <TabsTrigger value={INSTALL_METHODS.cli}>CLI</TabsTrigger>
      </TabsList>
      <TabsContent value={INSTALL_METHODS.package}>
        <PackageInstall packages={packagesFor(pkg)} />
      </TabsContent>
      <TabsContent value={INSTALL_METHODS.cli}>
        <RegistryAdd target={registryItemUrl(item)} />
      </TabsContent>
    </Tabs>
  );
}
