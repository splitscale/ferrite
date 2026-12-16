import type { MDXComponents } from 'mdx/types';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import { RegistryInstall } from '@/components/registry-install';
import { ComponentPreview } from '@/components/component-preview';
import { InstallTabs } from '@/components/install-tabs';
import { PackageInstall } from '@/components/package-install';
import { RegistryAdd } from '@/components/registry-add';

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    Tab,
    Tabs,
    RegistryInstall,
    ComponentPreview,
    InstallTabs,
    PackageInstall,
    RegistryAdd,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
