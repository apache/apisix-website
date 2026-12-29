import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cache } from 'react';
import { translatedId } from '../scripts/sections.mjs';
import type { Root } from 'fumadocs-core/page-tree';
import type { TOCItemType } from 'fumadocs-core/toc';

export type Params = { params: Promise<{ path: string[] }> };
export type Entry = { title: string; url: string };
export type Plugin = { name: string; url: string; icon: string; description: string };
export type Group = { id: string; anchor: string; title: string; plugins: Plugin[] };
type Page = {
  path: string;
  title: string;
  robots: string;
  h1Id?: string;
  description: string;
  metaTitle: string;
  canonical: string;
  alternates: { lang: string; url: string }[];
  schema: Record<string, unknown>[];
  html: string;
  toc: TOCItemType[];
  tree: Root;
  versions: Entry[];
  versionLabel?: string;
  markdownUrl?: string;
  openApiUrl?: string;
  prev?: Entry;
  next?: Entry;
  groups?: Group[];
};
const data = join(process.cwd(), 'generated');
const rows: { path: string }[] = JSON.parse(readFileSync(join(data, 'pages.json'), 'utf-8'));
export const urls = new Set(rows.map((p) => p.path));
urls.add('/plugins/').add('/zh/plugins/');
export const readPage = cache((path: string): Page => {
  if (!urls.has(path)) throw new Error('Unknown page ' + path);
  return JSON.parse(readFileSync(join(data, path, 'index.json'), 'utf-8'));
});
export function pluginCount(groups: Group[]) {
  return groups.reduce((count, group) => count + group.plugins.length, 0);
}
export const start = '/docs/apisix/getting-started/README/';
export const ingress = '/docs/ingress-controller/overview/';
export const legal = cache((lang: string): { text: string; links: Entry[] } =>
  JSON.parse(readFileSync(join(data, lang, 'legal.json'), 'utf-8')),
);

// Translated guides can add or omit sections. Only use anchors present on
// the other page, never a heading's ordinal position.
export function sectionLinks(doc: Page, opposite: string) {
  const result: Record<string, string> = {};
  if (!doc.toc?.length || !urls.has(opposite)) return result;
  const other = readPage(opposite);
  const [en, zh] = doc.path.startsWith('/zh/') ? [other, doc] : [doc, other];
  const ids = new Set(zh.toc.map((h) => h.url.slice(1)));
  for (const h of en.toc) {
    const key = h.url.slice(1);
    const match = translatedId(ids, key, zh.path);
    if (match) {
      if (doc === en) result[key] = match;
      else result[match] = key;
    }
  }
  // For untranslated subsections stay within the nearest translated parent.
  const parents: string[] = [];
  for (const h of doc.toc) {
    const id = h.url.slice(1);
    parents.length = h.depth;
    const parent = parents.findLast(Boolean);
    if (!result[id] && parent) result[id] = parent;
    parents[h.depth] = result[id];
  }
  return result;
}
