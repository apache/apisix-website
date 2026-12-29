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
  useSearch,
  type SharedProps,
} from 'fumadocs-ui/components/dialog/search';
import { Blocks, BookOpen, CornerDownLeft, Hash, Network, X } from 'lucide-react';
import {
  loadIndex,
  norm,
  rememberSearch,
  search,
  searchLabels,
  takeSearch,
  type Entry,
} from '../marketing/public/search.js';
import { revealFragment } from './article-tabs';
import './search.css';

function highlight(text: string, pattern: RegExp | null) {
  if (!pattern) return text;
  return text.split(pattern).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

// The dialog initially selects the first hit. Re-select the opened result on Back.
function RestoreSelection({ id }: { id: string }) {
  const { setActive } = useSearch();
  useEffect(() => setActive(id), [id, setActive]);
  return null;
}

export function SearchDocs(props: SharedProps) {
  const { locale } = useI18n();
  const zh = locale === 'zh';
  const labels = { docs: zh ? '文档' : 'Docs', ...searchLabels(zh) };
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<keyof typeof labels>('docs');
  const [selected, setSelected] = useState('');
  const [docs, setDocs] = useState<Entry[]>();
  const [site, setSite] = useState<Entry[]>();
  const [failed, setFailed] = useState(false);
  const fullSite = scope === 'all';
  const items = useMemo(
    () => (fullSite ? site && docs && [...site, ...docs] : docs),
    [fullSite, docs, site],
  );
  useEffect(() => {
    if (!props.open) {
      setQuery('');
      setScope('docs');
      setSelected('');
      setFailed(false);
      return;
    }
    if (items || failed) return;
    const controller = new AbortController();
    const loadSite = fullSite && docs !== undefined;
    loadIndex(locale, loadSite, controller.signal)
      .then(loadSite ? setSite : setDocs)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [props.open, locale, items, docs, fullSite, failed]);

  useEffect(() => {
    function restore() {
      const saved = takeSearch();
      const url = new URL(location.href);
      if (url.searchParams.has('q')) {
        setQuery(url.searchParams.get('q')!.slice(0, 120));
        url.searchParams.delete('q');
        history.replaceState(history.state, '', url);
      } else if (saved) {
        setQuery(saved.query);
        setScope(saved.scope);
        setSelected(saved.selected);
      } else return;
      props.onOpenChange(true);
    }
    restore();
    window.addEventListener('pageshow', restore);
    window.addEventListener('popstate', restore);
    return () => {
      window.removeEventListener('pageshow', restore);
      window.removeEventListener('popstate', restore);
    };
  }, []);
  const q = norm(query);
  const results = useMemo(() => {
    if (!items) return [];
    const { hits, pattern } = search(items, q, scope === 'docs' ? 'all' : scope);
    return hits.map(({ row, heading, url, summary }) => {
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
        onSelect: () => {
          if (new URL(url, location.href).href === location.href)
            requestAnimationFrame(revealFragment);
          else {
            rememberSearch(query, scope, url);
            window.location.assign(url);
          }
        },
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
                    : row.scope === 'resource' || row.scope === 'site'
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
  }, [items, q, query, scope, zh]);

  return (
    <SearchDialog
      {...props}
      search={query}
      onSearchChange={(value) => {
        setSelected('');
        setQuery(value);
      }}
      isLoading={!items && !failed}
    >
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
            placeholder={
              fullSite
                ? zh
                  ? '搜索整个网站'
                  : 'Search the entire site'
                : zh
                  ? '搜索文档、插件或配置项'
                  : 'Search docs, plugins or settings'
            }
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
                setFailed(false);
                setSelected('');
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
                  {!fullSite && (
                    <button
                      onClick={() => {
                        setScope('all');
                        input.current?.focus();
                      }}
                    >
                      {zh ? '搜索全站' : 'Search full site'}
                    </button>
                  )}
                </>
              )}
            </div>
          )}
        />
        {selected && results.some((item) => item.id === selected) && (
          <RestoreSelection id={selected} />
        )}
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
