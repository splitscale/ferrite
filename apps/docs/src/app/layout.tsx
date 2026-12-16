import { JetBrains_Mono, Roboto_Flex } from 'next/font/google';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { Toaster } from '@splitscale/ferrite';
import { StaticSearchDialog } from '@/components/static-search-dialog';
import '@/app/global.css';

const robotoFlex = Roboto_Flex({ subsets: ['latin'], variable: '--font-roboto-flex', axes: ['opsz'] });
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains-mono' });

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${robotoFlex.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <RootProvider search={{ SearchDialog: StaticSearchDialog }}>{children}</RootProvider>
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
