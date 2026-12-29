// Shared by Fumadocs and the static product pages. Keep the index out of both bundles.
/**
 * @typedef {object} Entry
 * @property {string} path
 * @property {string} title
 * @property {string} desc
 * @property {string} aliases
 * @property {'apisix' | 'plugin' | 'ingress' | 'resource' | 'site'} scope
 * @property {string} [project]
 * @property {[string, string, string, string[]?][]} [headings]
 */
export function searchLabels(zh) {
  return {
    all: zh ? '全站' : 'Full site',
    apisix: 'APISIX',
    ingress: 'Ingress',
    plugin: zh ? '插件' : 'Plugins',
  };
}

/** @returns {Promise<Entry[]>} */
export async function loadIndex(locale, site, signal) {
  const path = site ? '/marketing/search-' : '/search/';
  const response = await fetch(path + locale + '.json', { signal });
  if (!response.ok) throw new Error(String(response.status));
  const rows = await response.json();
  if (!site) return rows;
  return rows.map(([title, path, project, desc, aliases]) => ({
    title,
    path,
    project,
    desc: desc || '',
    aliases: aliases || '',
    scope: 'site',
  }));
}

// Keep search terms on the originating history entry, out of shared URLs.
export function rememberSearch(query, scope, selected) {
  history.replaceState({ ...history.state, apisixSearch: { query, scope, selected } }, '');
}

export function takeSearch() {
  const saved = history.state?.apisixSearch;
  if (saved) history.replaceState({ ...history.state, apisixSearch: null }, '');
  return saved;
}

export function norm(value) {
  return value
    .toLowerCase()
    .replace(/[-/_\s]+/g, ' ')
    .trim();
}

// Prefer a page over its subsections for a direct lookup. Otherwise link to the
// best matching heading within each page, so long reference pages get one hit.
function lookup(row, q, every) {
  if (!q) return { score: 0, heading: '', url: row.path, summary: row.desc };
  const title = norm(row.title);
  const alias = norm(row.aliases);
  const slug = norm(row.path.replace(/^\/(zh\/)?(docs\/(?=.))?/, ''));
  const site = row.scope === 'site';
  const known = (' ' + alias + ' ').includes(' ' + q + ' ');
  const direct =
    title === q || slug === q || (site && alias === q)
      ? 0
      : (title.startsWith(q) && every(title)) || known || (site && norm(row.project) === q)
        ? 1
        : title.includes(q) && every(title)
          ? 3
          : slug.endsWith(q) && every(slug)
            ? 4
            : 10;
  let best = { score: direct, heading: '', url: row.path, summary: row.desc };
  if (known && title !== q) {
    const exact = row.headings?.find(([name]) => norm(name) === q);
    if (exact)
      return {
        score: 1,
        heading: exact[0],
        url: row.path + '#' + encodeURIComponent(exact[1]),
        summary: exact[2] || row.desc,
      };
  }
  if (direct === 0) return best;
  const context = title + ' ' + slug + ' ' + alias;
  const pageMatches = every(context);
  const fieldQuery = q.startsWith(title + ' ') ? q.slice(title.length + 1) : q;
  for (const [heading, id, text, fields] of row.headings ?? []) {
    const field = fields?.find((key) => norm(key) === fieldQuery);
    if (field) {
      return {
        score: Math.min(direct, 2),
        field,
        heading: '',
        url: row.path + '#' + encodeURIComponent(id),
        summary: field + ' · ' + heading,
      };
    }
    if (direct < 10) continue;
    const name = norm(heading);
    const label = context + ' ' + name;
    const score =
      name === q
        ? 2
        : name.startsWith(q) && every(name)
          ? 3
          : name.includes(q) && every(name)
            ? 4
            : !pageMatches && every(label)
              ? 5
              : !pageMatches && every(label + ' ' + norm(text))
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

/**
 * @param {Entry[]} items
 * @param {string} q Normalized query
 * @param {string} scope
 */
export function search(items, q, scope) {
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
  const subset = items.filter(
    (row) => /^\/(?![\/\\])[^\t\n\r]*$/.test(row.path) && (scope === 'all' || row.scope === scope),
  );
  // Abbreviations such as SSO must not match unrelated words such as processor.
  const short = terms
    .filter((term) => /^[a-z]{2,4}$/.test(term))
    .map((term) => new RegExp('(^|[^a-z0-9])' + term + '($|[^a-z0-9])'));
  const every = (text) =>
    terms.every((term) => text.includes(term)) && short.every((term) => term.test(text));
  const hits = (q ? subset : subset.slice(0, 5))
    .map((row) => ({ row, ...lookup(row, q, every) }))
    .filter((hit) => hit.score < 10)
    .sort((a, b) => a.score - b.score)
    // Never hide an exact result for a field shared by many plugins.
    .filter((hit, i) => i < 16 || hit.field);
  return { hits, pattern };
}
