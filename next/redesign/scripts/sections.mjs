import chinese from './zh.json' with { type: 'json' };

export function translatedId(ids, key) {
  if (ids.has(key)) return key;
  if (Object.hasOwn(chinese.sections, key)) return chinese.sections[key].find((id) => ids.has(id));
}
