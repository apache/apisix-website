import { readFileSync } from 'node:fs';
import '../styles.css';
import { Providers } from '../interactive';
import { readPage, type Params } from '../content';

const matomo = readFileSync('../../shared/matomo-tracker.js', 'utf8');
export default async function Layout({ children, params }: Params & { children: React.ReactNode }) {
  const { path } = await params;
  const zh = path[0] === 'zh';
  const categories: Record<string, string> = {};
  if (path.at(-1) === 'plugins') {
    for (const group of readPage('/' + path.join('/') + '/').groups ?? []) {
      categories[group.id.toLowerCase()] = group.id;
      categories[group.anchor.replaceAll('-', ' ')] = group.id;
    }
  }
  return (
    <html lang={zh ? 'zh-CN' : 'en'} suppressHydrationWarning>
      <body>
        <Providers zh={zh} categories={categories}>
          {children}
        </Providers>
        <script data-analytics="matomo" dangerouslySetInnerHTML={{ __html: matomo }} />
      </body>
    </html>
  );
}
