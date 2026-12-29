'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import {
  SearchDialog,
  SearchDialogContent,
  SearchDialogHeader,
  SearchDialogInput,
  SearchDialogIcon,
  SearchDialogClose,
  SearchDialogOverlay,
  SearchDialogFooter,
  SearchDialogList,
  SearchDialogListItem,
  type SharedProps,
} from 'fumadocs-ui/components/dialog/search';
import { Blocks, BookOpen, CornerDownLeft, Hash, Network, X } from 'lucide-react';
import './search.css';

type Scope = 'apisix' | 'plugin' | 'ingress';
type Entry = {
  path: string;
  title: string;
  desc: string;
  aliases: string;
  scope: Scope | 'resource';
  project?: string;
  headings: [title: string, id: string, summary: string][];
};
function norm(value: string) {
  return value
    .toLowerCase()
    .replace(/[-/_\s]+/g, ' ')
    .trim();
}

// Prefer a page over its subsections for a direct lookup. Otherwise link to the
// best matching heading within each page, so long reference pages get one hit.
function lookup(row: Entry, q: string, terms: string[]) {
  // Abbreviations such as SSO must not match unrelated words such as processor.
  const short = terms
    .filter((term) => /^[a-z]{2,4}$/.test(term))
    .map((term) => new RegExp('(^|[^a-z0-9])' + term + '($|[^a-z0-9])'));
  const every = (text: string) =>
    terms.every((term) => text.includes(term)) && short.every((term) => term.test(text));
  const title = norm(row.title);
  const alias = norm(row.aliases);
  const slug = norm(row.path.split('/docs/').pop()!);
  const known = (' ' + alias + ' ').includes(' ' + q + ' ');
  const direct =
    title === q
      ? 0
      : title.startsWith(q) || known
        ? 1
        : title.includes(q) && every(title)
          ? 3
          : slug.endsWith(q) && every(slug)
            ? 4
            : 10;
  let best = { score: direct, heading: '', url: row.path, summary: row.desc };
  if (known && title !== q) {
    const exact = row.headings.find(([name]) => norm(name) === q);
    if (exact)
      return {
        score: 1,
        heading: exact[0],
        url: row.path + '#' + encodeURIComponent(exact[1]),
        summary: exact[2] || row.desc,
      };
  }
  if (direct < 10) return best;
  const context = title + ' ' + slug + ' ' + alias;
  for (const [heading, id, text] of row.headings) {
    const name = norm(heading);
    const label = context + ' ' + name;
    const score =
      name === q
        ? 2
        : name.startsWith(q)
          ? 3
          : name.includes(q) && every(name)
            ? 4
            : every(label) && !every(context)
              ? 5
              : every(label + ' ' + norm(text)) && !every(context)
                ? 8
                : 10;
    if (score < best.score) {
      best = {
        score,
        heading,
        url: row.path + '#' + encodeURIComponent(id),
        summary: text || row.desc,
      };
      if (score === 2) break;
    }
  }
  if (best.score > 6 && every(context + ' ' + norm(row.desc))) {
    return { score: 6, heading: '', url: row.path, summary: row.desc };
  }
  return best;
}

function highlight(text: string, pattern: RegExp | null) {
  if (!pattern) return text;
  return text.split(pattern).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

export function SearchDocs(props: SharedProps) {
  const { locale } = useI18n();
  const zh = locale === 'zh';
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<Scope | 'all'>('all');
  const [items, setItems] = useState<Entry[]>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!props.open) {
      setQuery('');
      setScope('all');
      setFailed(false);
      return;
    }
    if (items || failed) return;
    const controller = new AbortController();
    fetch('/search/' + locale + '.json', { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json();
      })
      .then(setItems)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [props.open, locale, items, failed]);

  useEffect(() => {
    // Marketing pages link into this dialog using the same search query.
    const url = new URL(location.href);
    if (!url.searchParams.has('q')) return;
    setQuery(url.searchParams.get('q')!.slice(0, 120));
    props.onOpenChange(true);
    url.searchParams.delete('q');
    history.replaceState(history.state, '', url);
  }, []);
  const labels = {
    all: zh ? '全部' : 'All',
    apisix: 'APISIX',
    ingress: 'Ingress',
    plugin: zh ? '插件' : 'Plugins',
  };
  const q = norm(query);
  const results = useMemo(() => {
    if (!items) return [];
    const terms = q.split(' ');
    const pattern = q
      ? new RegExp(
          '(' +
            terms
              .slice(0, 8)
              .map((term) => term.replace(/[.*+?^$()|[\]\\]/g, '\\$&'))
              .join('|') +
            ')',
          'gi',
        )
      : null;
    const subset = items.filter((row) => scope === 'all' || row.scope === scope);
    return (q ? subset : subset.slice(0, 5))
      .map((row) => ({ row, ...lookup(row, q, terms) }))
      .filter((hit) => hit.score < 10)
      .sort((a, b) => a.score - b.score)
      .slice(0, 16)
      .map(({ row, heading, url, summary }) => {
        const Icon = heading
          ? Hash
          : row.scope === 'plugin'
            ? Blocks
            : row.scope === 'ingress'
              ? Network
              : BookOpen;
        return {
          id: url,
          // Some search results use the original Astro renderer, which has no Next payload.
          type: 'action' as const,
          onSelect: () => window.location.assign(url),
          node: (
            <>
              <Icon size={17} aria-hidden />
              <span className="hit-copy">
                <span className="hit-title">
                  {highlight(heading || row.title, pattern)}{' '}
                  <small>
                    ·{' '}
                    {heading
                      ? row.title
                      : row.scope === 'resource'
                        ? row.project
                        : labels[row.scope]}
                  </small>
                </span>
                <span className="hit-summary">{highlight(summary, pattern)}</span>
              </span>
              <CornerDownLeft size={15} aria-hidden />
            </>
          ),
        };
      });
  }, [items, q, scope, zh]);

  return (
    <SearchDialog {...props} search={query} onSearchChange={setQuery} isLoading={!items && !failed}>
      <SearchDialogOverlay className="lookup-mask" />
      <SearchDialogContent
        className="lookup"
        onKeyDownCapture={(event) => {
          // Fumadocs otherwise treats Enter on the scope buttons as a result selection.
          if (event.key === 'Enter' && (event.target as HTMLElement).closest('button'))
            event.stopPropagation();
        }}
      >
        <SearchDialogHeader className="lookup-input">
          <SearchDialogIcon />
          <SearchDialogInput
            ref={input}
            maxLength={120}
            placeholder={zh ? '搜索文档、插件或配置项' : 'Search docs, plugins or settings'}
          />
          {query && (
            <button
              aria-label={zh ? '清空' : 'Clear'}
              onClick={() => {
                setQuery('');
                input.current?.focus();
              }}
            >
              <X size={17} />
            </button>
          )}
          <SearchDialogClose>Esc</SearchDialogClose>
        </SearchDialogHeader>
        <div className="lookup-scopes" role="group" aria-label={zh ? '搜索范围' : 'Search scope'}>
          {(Object.keys(labels) as (keyof typeof labels)[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={scope === key}
              onClick={() => {
                setScope(key);
                input.current?.focus();
              }}
            >
              {labels[key]}
            </button>
          ))}
          <span aria-live="polite">
            {!q ? (zh ? '常用文档' : 'Quick links') : zh ? '搜索结果' : 'Top matches'}
          </span>
        </div>
        <SearchDialogList
          items={results}
          Item={({ item, onClick }) => (
            <SearchDialogListItem item={item} onClick={onClick} className="lookup-hit">
              {item.type === 'action' && item.node}
            </SearchDialogListItem>
          )}
          Empty={() => (
            <div role="status" className="lookup-empty">
              {failed ? (
                <button onClick={() => setFailed(false)}>
                  {zh ? '加载失败，点击重试' : 'Could not load search. Retry'}
                </button>
              ) : !items ? (
                zh ? (
                  '正在载入索引…'
                ) : (
                  'Loading index…'
                )
              ) : (
                <>
                  {zh ? '没有找到结果，试试其他关键词。' : 'No matches. Try another keyword.'}
                  {scope !== 'all' && (
                    <button
                      onClick={() => {
                        setScope('all');
                        input.current?.focus();
                      }}
                    >
                      {zh ? '搜索全部文档' : 'Search all docs'}
                    </button>
                  )}
                </>
              )}
            </div>
          )}
        />
        <SearchDialogFooter className="lookup-footer">
          <kbd>↑</kbd>
          <kbd>↓</kbd>
          {zh ? '选择' : 'Navigate'}
          <kbd>↵</kbd>
          {zh ? '打开' : 'Open'}
          <kbd>Esc</kbd>
          {zh ? '关闭' : 'Close'}
        </SearchDialogFooter>
      </SearchDialogContent>
    </SearchDialog>
  );
}
