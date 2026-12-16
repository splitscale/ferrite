import { ServerCodeBlock } from 'fumadocs-ui/components/codeblock.rsc';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import { npmInstallCommand, registryInstallCommand, type InstallPackage } from '@/lib/helpers/install-commands';

export interface InstallTabsProps {
  item: string;
  pkg?: InstallPackage;
}

export function InstallTabs({ item, pkg = 'components' }: InstallTabsProps) {
  return (
    <Tabs items={['npm', 'shadcn registry']} className="not-prose">
      <Tab value="npm">
        <ServerCodeBlock lang="bash" code={npmInstallCommand(pkg)} />
      </Tab>
      <Tab value="shadcn registry">
        <ServerCodeBlock lang="bash" code={registryInstallCommand(item)} />
      </Tab>
    </Tabs>
  );
}
