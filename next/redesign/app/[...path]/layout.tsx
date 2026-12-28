import { readFileSync } from 'node:fs';
import '../styles.css';
import { Providers } from '../interactive';
import type { Params } from '../content';

const matomo = readFileSync('../../shared/matomo-tracker.js', 'utf8');
export default async function Layout({ children, params }: Params & { children: React.ReactNode }) {
  const zh = (await params).path[0] === 'zh';
  return (
    <html lang={zh ? 'zh-CN' : 'en'} suppressHydrationWarning>
      <body>
        <Providers zh={zh}>{children}</Providers>
        <script data-analytics="matomo" dangerouslySetInnerHTML={{ __html: matomo }} />
      </body>
    </html>
  );
}
