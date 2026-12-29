(() => {
  const cn = document.documentElement.lang.startsWith('zh');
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
  const engine = one('.engine');
  if (engine) {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => (motion.matches ? engine.pauseAnimations() : engine.unpauseAnimations());
    update();
    motion.addEventListener('change', update);
  }
  const dialog = one('dialog');
  const query = one('dialog input');
  const results = one('.results');
  function normalize(text) {
    return text
      .toLowerCase()
      .replaceAll(/[\s_-]+/g, ' ')
      .trim();
  }
  let searchData = [];
  function find() {
    const term = normalize(query.value);
    // Prefer document names and known aliases to incidental mentions in summaries.
    function score([title, , kind, summary, aliases = '']) {
      const name = normalize(title);
      if (
        name === term ||
        (aliases && normalize(aliases) === term) ||
        (kind.endsWith(' Gateway') && normalize(kind) === term)
      )
        return 0;
      if (name.startsWith(term)) return 1;
      if (normalize(kind) === term) return 2;
      if ((' ' + normalize(aliases) + ' ').includes(' ' + term + ' ')) return 3;
      const matches = (text) =>
        /^[a-z]{2,4}$/.test(term) ? text.split(/[^a-z0-9]+/).includes(term) : text.includes(term);
      if (matches(name)) return 4;
      if (matches(normalize([kind, summary, aliases].join(' ')))) return 5;
      return -1;
    }
    const suggestions = searchData
      .map((row) => [row, score(row)])
      .filter(([, rank]) => rank >= 0)
      .sort((a, b) => a[1] - b[1])
      .slice(0, 11)
      .map(([row]) => row);
    if (term) {
      const label = cn ? '搜索所有文档章节 →' : 'Search all documentation sections →';
      const path = (cn ? '/zh' : '') + '/docs/?q=' + encodeURIComponent(query.value.trim());
      suggestions.push([label, path, cn ? '文档' : 'Docs']);
    }
    results.replaceChildren();
    for (const [title, href, type] of suggestions) {
      const a = document.createElement('a');
      a.href = href;
      const category = document.createElement('small');
      category.textContent = type;
      a.append(title, category);
      results.append(a);
    }
    results.scrollTop = 0;
  }
  function openSearch() {
    setNav(false);
    closeMenus();
    query.value = '';
    find();
    if (!searchData.length) {
      results.textContent = cn ? '正在加载搜索索引…' : 'Loading search index…';
      fetch('/marketing/search-' + (cn ? 'zh' : 'en') + '.json')
        .then((response) => {
          if (!response.ok) throw new Error(String(response.status));
          return response.json();
        })
        .then((data) => {
          searchData = data;
          find();
        })
        .catch(() => {
          if (!query.value.trim())
            results.textContent = cn
              ? '请输入关键词搜索所有文档。'
              : 'Enter a term to search the documentation.';
        });
    }
    dialog.showModal();
    query.focus();
  }
  all('[data-search]').forEach((btn) => (btn.onclick = openSearch));
  query.oninput = find;
  one('dialog button').onclick = () => dialog.close();
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target.closest('a')) dialog.close();
  });
  document.addEventListener('keydown', (e) => {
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
    if (!dialog.open || e.isComposing) return;
    const links = all('.results a');
    if (e.key === 'Enter' && e.target === query) links[0]?.click();
    if (['ArrowDown', 'ArrowUp'].includes(e.key) && links.length) {
      e.preventDefault();
      const index = links.indexOf(document.activeElement);
      const next = index + (e.key === 'ArrowDown' ? 1 : -1);
      (links[next] || query).focus();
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
    buttons.forEach((button, i) => button.addEventListener('click', () => select(i)));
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
