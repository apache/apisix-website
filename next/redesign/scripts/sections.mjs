import chinese from './zh.json' with { type: 'json' };

export function sectionAliases(path) {
  const page = path.match(/^\/zh\/docs\/apisix\/(.*)\/$/)?.[1];
  return page && Object.hasOwn(chinese.anchors, page) ? chinese.anchors[page] : {};
}

export function translatedId(ids, key, path) {
  if (ids.has(key)) return key;
  const alias = sectionAliases(path)[key];
  if (ids.has(alias)) return alias;
  if (Object.hasOwn(chinese.sections, key)) return chinese.sections[key].find((id) => ids.has(id));
}
