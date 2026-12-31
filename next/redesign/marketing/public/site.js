(() => {
  const one = (s) => document.querySelector(s);
  const all = (s) => Array.from(document.querySelectorAll(s));
  const nav = one('#nav');
  const toggle = one('.toggle');
  function setNav(open) {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
  }
  toggle.onclick = () => setNav(!nav.classList.contains('open'));
  function closeMenus(keep) {
    for (const menu of all('.menu[open]')) if (menu !== keep) menu.open = false;
  }
  document.addEventListener('click', (e) => {
    closeMenus(e.target.closest('a') ? null : e.target.closest('.menu'));
    if (!toggle.contains(e.target) && (!nav.contains(e.target) || e.target.closest('a')))
      setNav(false);
  });
  const dialog = one('dialog');
  const cn = (dialog.lang || document.documentElement.lang).startsWith('zh');
  const query = one('dialog input');
  const results = one('.results');
  const status = one('dialog .lookup-empty');
  const scopes = all('dialog [data-scope]');
  const t = (en, zh) => (cn ? zh : en);
  const locale = t('en', 'zh');
  let scope, index, active;
  let loading = false;

  function select(link) {
    if (link && link === active) return;
    active?.setAttribute('aria-selected', 'false');
    active = link;
    query.setAttribute('aria-expanded', String(!!link));
    if (link) {
      link.setAttribute('aria-selected', 'true');
      query.setAttribute('aria-activedescendant', link.id);
    } else {
      query.removeAttribute('aria-activedescendant');
    }
  }

  function highlighted(name, text, pattern) {
    const span = document.createElement('span');
    span.className = name;
    text.split(pattern || undefined).forEach((part, i) => {
      if (i % 2) {
        const mark = document.createElement('mark');
        mark.textContent = part;
        span.append(mark);
      } else span.append(part);
    });
    return span;
  }

  function find() {
    const q = query.value.trim();
    results.replaceChildren();
    one('dialog .lookup-scopes span').textContent = q
      ? t('Top matches', '搜索结果')
      : t('Quick links', '常用链接');
    if (index) {
      const { hits, pattern } = index.search(index.items, index.norm(q), scope);
      for (const { row, url, heading, summary } of hits) {
        const a = document.createElement('a');
        a.className = 'lookup-hit';
        a.id = 'site-hit-' + results.childElementCount;
        a.href = url;
        a.tabIndex = -1;
        a.setAttribute('role', 'option');
        a.setAttribute('aria-selected', 'false');
        a.onpointermove = () => select(a);
        const copy = document.createElement('span');
        copy.className = 'hit-copy';
        const title = highlighted('hit-title', heading || row.title, pattern);
        const label = document.createElement('small');
        label.textContent = ' · ' + (heading ? row.title : index.labels[row.scope] || row.project);
        title.append(label);
        copy.append(title, highlighted('hit-summary', summary, pattern));
        a.append(copy);
        results.append(a);
      }
    }
    results.scrollTop = 0;
    select(results.firstElementChild);
    status.hidden = !!active;
    results.hidden = !active;
    if (active) return;
    if (loading) {
      status.textContent = t('Loading index…', '正在载入索引…');
      return;
    }
    status.textContent = index
      ? t('No matches. Try another keyword.', '没有找到结果，试试其他关键词。')
      : '';
    if (!index || scope !== 'all') {
      const button = document.createElement('button');
      button.textContent = index
        ? t('Search all', '搜索全部')
        : t('Could not load search. Retry', '加载失败，点击重试');
      button.onclick = () => startSearch('all');
      status.append(button);
    }
    if (!index && q) {
      const link = document.createElement('a');
      link.href = (cn ? '/zh' : '') + '/docs/?q=' + encodeURIComponent(q);
      link.textContent = t('Search documentation →', '搜索文档 →');
      status.append(link);
    }
  }

  async function startSearch(nextScope) {
    scope = nextScope;
    for (const btn of scopes) btn.setAttribute('aria-pressed', String(btn.dataset.scope === scope));
    query.focus();
    if (index || loading) return find();
    loading = true;
    find();
    try {
      const matcher = await import('./search.js');
      const [site, docs] = await Promise.all([
        matcher.loadIndex(locale, true),
        matcher.loadIndex(locale, false),
      ]);
      index = { ...matcher, items: [...site, ...docs], labels: matcher.searchLabels(cn) };
    } catch {
      index = undefined;
    }
    loading = false;
    find();
  }

  function openSearch() {
    setNav(false);
    closeMenus();
    query.value = '';
    dialog.showModal();
    startSearch('all');
  }
  const searchButton = one('[data-search]');
  searchButton.onclick = openSearch;
  searchButton.disabled = false;
  async function restoreSearch() {
    if (!history.state?.apisixSearch) return;
    const { takeSearch } = await import('./search.js');
    const saved = takeSearch();
    if (!saved) return;
    dialog.showModal();
    query.value = saved.query;
    await startSearch(saved.scope);
    const selected = Array.from(results.children).find((a) => a.href === saved.selected);
    if (selected) {
      select(selected);
      selected.scrollIntoView({ block: 'nearest' });
    }
  }
  window.addEventListener('pageshow', restoreSearch);
  window.addEventListener('popstate', restoreSearch);
  scopes.forEach((btn) => (btn.onclick = () => startSearch(btn.dataset.scope)));
  query.oninput = find;
  one('dialog .lookup-input button').onclick = () => dialog.close();
  dialog.addEventListener('click', (e) => {
    const hit = e.target.closest('a');
    if (hit && index && hit.href !== location.href && !e.ctrlKey && !e.metaKey && !e.shiftKey)
      index.rememberSearch(query.value, scope, hit.href);
    if (e.target === dialog || hit) dialog.close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.isComposing || e.keyCode === 229) return;
    if (e.key === 'Escape') {
      if (dialog.open) {
        e.preventDefault();
        dialog.close();
      }
      closeMenus();
      setNav(false);
    }
    if (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      if (!dialog.open) openSearch();
    }
    if (!dialog.open || e.target !== query) return;
    if (e.key === 'Enter') (active || status.querySelector('a'))?.click();
    if (active && ['ArrowDown', 'ArrowUp'].includes(e.key)) {
      e.preventDefault();
      select(
        e.key === 'ArrowDown'
          ? active.nextElementSibling || results.firstElementChild
          : active.previousElementSibling || results.lastElementChild,
      );
      active.scrollIntoView({ block: 'nearest' });
    }
  });
  if (!document.body.matches('.page-ai,.page-home')) return;
  all('[data-copy]').forEach(
    (btn) =>
      (btn.onclick = async () => {
        const target = btn.closest('.code').querySelector('code');
        const label = btn.querySelector('span');
        try {
          await navigator.clipboard.writeText(target.textContent);
          label.textContent = cn ? '已复制' : 'Copied';
        } catch {
          const selection = getSelection();
          selection.selectAllChildren(target);
          label.textContent = cn ? '已选中，请手动复制' : 'Selected · Copy manually';
        }
        setTimeout(() => (label.textContent = cn ? '复制' : 'Copy'), 2200);
      }),
  );

  // Tabs, demos, and the reference reader share keyboard-accessible buttons.
  const groups = ['panel', 'view', 'format', 'show', 'request'].map((name) => {
    const buttons = all('[data-' + name + ']');
    const panels = buttons.map((button) =>
      document.getElementById(button.getAttribute('aria-controls')),
    );
    function select(active) {
      buttons.forEach((button, i) => {
        button.setAttribute('aria-pressed', String(i === active));
        panels[i].hidden = i !== active;
      });
    }
    buttons.forEach((button, i) =>
      button.addEventListener('click', () => {
        select(i);
        if (name === 'panel') history.replaceState(history.state, '', '#' + panels[i].id);
      }),
    );
    select(0);
    return { panels, select };
  });
  function reveal() {
    if (!location.hash) return;
    let id;
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      return;
    }
    const target = document.getElementById(id);
    if (!target) return;
    let hidden = false;
    for (const { panels, select } of groups) {
      const index = panels.findIndex((panel) => panel.contains(target));
      if (index !== -1) {
        select(index);
        hidden = true;
      }
    }
    const fold = target.closest('details');
    if (fold) fold.open = true;
    if (hidden || fold) requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
  }
  window.addEventListener('hashchange', reveal);
  all('main a[href^="#"]').forEach((link) =>
    link.addEventListener('click', () => {
      if (link.hash === location.hash) reveal();
    }),
  );
  reveal();
  const slider = document.getElementById('share');
  if (!slider) return;
  function update() {
    document.getElementById('v1-weight').textContent = 100 - slider.valueAsNumber + '%';
    document.getElementById('v2-weight').textContent = slider.value + '%';
    slider.style.setProperty('--v2', slider.value + '%');
    slider.setAttribute('aria-valuetext', slider.value + '%');
  }
  slider.addEventListener('input', update);
  document.querySelectorAll('[data-value]').forEach(
    (button) =>
      (button.onclick = () => {
        slider.value = button.dataset.value;
        update();
      }),
  );
  update();
})();
