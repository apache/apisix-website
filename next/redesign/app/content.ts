import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { cache } from 'react';
import type { Root } from 'fumadocs-core/page-tree';
import type { TOCItemType } from 'fumadocs-core/toc';

export type Params = { params: Promise<{ path: string[] }> };
export type Entry = { title: string; url: string };
export type Plugin = { name: string; url: string; icon: string; description: string };
export type Group = { id: string; anchor: string; title: string; plugins: Plugin[] };
type Page = {
  path: string;
  title: string;
  h1Id?: string;
  description: string;
  metaTitle: string;
  canonical: string;
  alternates: { lang: string; url: string }[];
  schema: unknown[];
  languages?: { lang: string; url: string }[];
  html: string;
  toc: TOCItemType[];
  tree: Root;
  versions: Entry[];
  markdownUrl?: string;
  openApiUrl?: string;
  prev?: Entry;
  next?: Entry;
  groups?: Group[];
};
const data = join(process.cwd(), 'generated');
const rows: { path: string }[] = JSON.parse(readFileSync(join(data, 'pages.json'), 'utf-8'));
export const urls = new Set(rows.map((p) => p.path));
for (const path of ['/plugins/', '/zh/plugins/']) {
  if (existsSync(join(data, path, 'index.json'))) urls.add(path);
}
export function resolvePath(raw: string) {
  const path = raw.replace(/^https:\/\/apisix\.apache\.org/, '');
  const [base] = path.split('#');
  if (urls.has(base) || base === '/' || base === '/zh/') return path;
  const english = base.replace(/^\/zh\//, '/');
  if (urls.has(english)) return path.replace(/^\/zh\//, '/');
  return path.startsWith('/') ? 'https://apisix.apache.org' + path : path;
}
export const readPage = cache((path: string): Page => {
  if (!urls.has(path)) throw new Error('Unknown page ' + path);
  const page: Page = JSON.parse(readFileSync(join(data, path, 'index.json'), 'utf-8'));
  if (page.groups)
    for (const group of page.groups)
      for (const plugin of group.plugins) {
        plugin.url = resolvePath(plugin.url);
      }
  return page;
});
export function pluginCount(groups: Group[]) {
  return groups.reduce((count, group) => count + group.plugins.length, 0);
}
export const start = '/docs/apisix/getting-started/README/';
export const ingress = '/docs/ingress-controller/overview/';
