// Enhance the static Markdown in place so examples remain readable without JS.
export function enableTabs(
  article: Element,
  zh: boolean,
  onSelect: (panel: HTMLElement | null) => void,
) {
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const choices = new Map<string, (() => void)[]>();
  article.querySelectorAll<HTMLElement>('.doc-tabs').forEach((group, index) => {
    const panels = Array.from(group.querySelectorAll<HTMLElement>(':scope > .doc-panel'));
    if (
      !panels.length ||
      panels.some((panel) => !panel.firstElementChild?.matches('p:has(strong)'))
    )
      return;
    const list = document.createElement('div');
    list.role = 'tablist';
    list.ariaLabel = zh ? '配置方式' : 'Configuration method';
    const buttons = panels.map((panel, i) => {
      const label = panel.firstElementChild as HTMLElement;
      label.hidden = true;
      const button = document.createElement('button');
      button.type = 'button';
      button.role = 'tab';
      button.textContent = label.textContent;
      button.id = 'example-tab-' + index + '-' + i;
      panel.id = button.id + '-panel';
      panel.role = 'tabpanel';
      panel.tabIndex = 0;
      panel.setAttribute('aria-labelledby', button.id);
      button.setAttribute('aria-controls', panel.id);
      list.append(button);
      // Only peers declaring the same upstream groupId and value participate.
      const { group: id } = group.dataset;
      const { value } = panel.dataset;
      const key = id && value && id + ':' + value;
      const peers = (key && choices.get(key)) || [];
      peers.push(() => select(i));
      if (key) choices.set(key, peers);
      button.addEventListener(
        'click',
        () => {
          // Earlier steps can change height. Keep the active method under the pointer.
          const top = button.getBoundingClientRect().top;
          peers.forEach((activate) => activate());
          onSelect(panel);
          const delta = button.getBoundingClientRect().top - top;
          if (delta) window.scrollBy({ top: delta, behavior: 'instant' });
        },
        options,
      );
      button.addEventListener(
        'keydown',
        (event) => {
          const next = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: panels.length - 1 }[
            event.key
          ];
          if (next === undefined) return;
          event.preventDefault();
          const target = (next + panels.length) % panels.length;
          buttons[target].click();
          buttons[target].focus();
        },
        options,
      );
      return button;
    });
    function select(active: number) {
      panels.forEach((panel, i) => {
        panel.hidden = i !== active;
        buttons[i].tabIndex = i === active ? 0 : -1;
        buttons[i].ariaSelected = String(i === active);
      });
    }
    group.prepend(list);
    select(
      Math.max(
        0,
        panels.findIndex((panel) => panel.hasAttribute('data-default')),
      ),
    );
    controller.signal.addEventListener('abort', () => list.remove());
  });
  function followLink() {
    onSelect(null);
    revealFragment();
  }
  followLink();
  window.addEventListener('hashchange', followLink, options);
  // Switching tabs can hide the current fragment. Reusing its link fires no hashchange.
  document.addEventListener(
    'click',
    (event) => {
      if (!location.hash || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[href]');
      if (link?.href === location.href) followLink();
    },
    options,
  );
  return () => controller.abort();
}

// Keep the original hash available for repeat TOC clicks and search. When
// sharing, keep a precise section inside the selected panel, or link to the panel itself.
export function articleLink(active: HTMLElement | null) {
  const url = new URL(location.href);
  const target = document.getElementById(decodeFragment(url.hash));
  if (
    active &&
    !active.closest('[hidden]') &&
    (!active.contains(target) || target?.closest('[hidden]'))
  ) {
    const heading = Array.from(
      active.querySelectorAll('h2[id], h3[id], h4[id], h5[id], h6[id]'),
    ).find((el) => !el.closest('[hidden]'));
    url.hash = heading?.id || active.id;
  }
  return url.href;
}

export function revealFragment() {
  if (!location.hash) return;
  const target = document.getElementById(decodeFragment(location.hash));
  if (!target) return;
  let panel = target.closest('.doc-panel[hidden]');
  while (panel) {
    document.getElementById(panel.getAttribute('aria-labelledby')!)?.click();
    panel = panel.parentElement?.closest('.doc-panel[hidden]') ?? null;
  }
  target.scrollIntoView();
}

export function decodeFragment(hash: string) {
  try {
    return decodeURIComponent(hash.slice(1));
  } catch {
    return '';
  }
}
