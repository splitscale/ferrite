import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { baseOptions } from '@/lib/layout.shared';

export default function Layout({ children }: LayoutProps<'/blocks'>) {
  return <HomeLayout {...baseOptions()}>{children}</HomeLayout>;
}
