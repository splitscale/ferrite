import Link from 'next/link';
import { Button } from '@splitscale/ferrite';
import { HomeShowcase } from '@/demos/home-showcase';

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-12">
      <div className="flex flex-col items-start gap-3">
        <h1 className="text-heading font-semibold">Ferrite</h1>
        <p className="max-w-xl text-body-lg text-fg-muted">
          A dense React component system for data-heavy desktop tools, built on Base UI and
          Tailwind v4 and installable from npm or as a shadcn registry.
        </p>
        <div className="flex gap-2">
          <Button intent="primary" render={<Link href="/docs" />} nativeButton={false}>
            Get started
          </Button>
          <Button variant="outline" render={<Link href="/docs/components/data-grid" />} nativeButton={false}>
            Data grid
          </Button>
        </div>
      </div>
      <HomeShowcase />
    </main>
  );
}
