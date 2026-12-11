const ARRAY_PATCH = Symbol('uilo.arrayPatch');
const ARRAY_OP = Symbol('uilo.arrayOp');
const VALUE_PATCH = Symbol('uilo.valuePatch');
const OBJECT_PATCH = Symbol('uilo.objectPatch');
const CUSTOMIZE = Symbol('uilo.customize');

const isPlainObject = (value) => {
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
};

const operation = (type, payload = {}) => ({ [ARRAY_OP]: true, type, ...payload });

export const defineConfig = (config) => config;

export const append = (...values) => operation('append', { values });

export const prepend = (...values) => operation('prepend', { values });

export const replace = (...values) => operation('replace', { values });

export const remove = (...values) => operation('remove', { values });

export const removeBy = (key, value) => operation('removeBy', { key, value });

export const filter = (predicate) => operation('filter', { predicate });

export const map = (transform) => operation('map', { transform });

export const unique = () => operation('unique');

export const ops = (...operations) => ({
  [ARRAY_PATCH]: operations.flatMap((item) => (item?.[ARRAY_PATCH] ? item[ARRAY_PATCH] : [item])),
});

export const replaceValue = (value) => ({ [VALUE_PATCH]: value });

export const removeKey = (...keys) => ({ [OBJECT_PATCH]: keys });

export const customize = (recipe) => ({ [CUSTOMIZE]: recipe });

const OPERATIONS = {
  append: (current, item) => [...current, ...item.values],
  prepend: (current, item) => [...item.values, ...current],
  replace: (current, item) => [...item.values],
  remove: (current, item) =>
    current.filter((value) => !item.values.some((target) => Object.is(value, target))),
  removeBy: (current, item) => current.filter((value) => value?.[item.key] !== item.value),
  filter: (current, item) => current.filter(item.predicate),
  map: (current, item) => current.map(item.transform),
  unique: (current) => [...new Set(current)],
};

const applyOperation = (current, item) => {
  if (typeof item === 'function') return item(current);
  const handler = OPERATIONS[item.type];
  return handler ? handler(current, item) : current;
};

const applyOps = (current, operations) =>
  operations.reduce(applyOperation, Array.isArray(current) ? [...current] : []);

const applyObjectKeys = (current, keys) => {
  const removeKeys = new Set(keys);
  return Object.fromEntries(Object.entries(current).filter(([key]) => !removeKeys.has(key)));
};

const applyPatchValue = (current, patch) => {
  if (patch[CUSTOMIZE]) return patch[CUSTOMIZE](current);
  if (patch[VALUE_PATCH]) return patch[VALUE_PATCH];
  if (patch[ARRAY_PATCH]) return applyOps(current, patch[ARRAY_PATCH]);
  if (patch[OBJECT_PATCH]) return applyObjectKeys(current, patch[OBJECT_PATCH]);
  return applyOps(current, [patch]);
};

const isPatch = (value) =>
  Boolean(
    value?.[CUSTOMIZE] ||
    value?.[VALUE_PATCH] ||
    value?.[ARRAY_PATCH] ||
    value?.[OBJECT_PATCH] ||
    value?.[ARRAY_OP],
  );

const mergePlain = (current, patch) =>
  isPlainObject(current) ? mergeObject(current, patch) : mergeObject({}, patch);

const mergeValue = (current, patch) => {
  if (patch === undefined) return current;
  if (patch === null) return null;
  if (isPatch(patch)) return applyPatchValue(current, patch);
  if (Array.isArray(patch)) return Array.isArray(current) ? [...current, ...patch] : [...patch];
  if (isPlainObject(patch)) return mergePlain(current, patch);
  return patch;
};

const mergeObject = (base, patch) => {
  const result = { ...base };
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined) continue;
    result[key] = mergeValue(result[key], value);
  }
  return result;
};

const applyPatch = (current, patch) =>
  typeof patch === 'function' ? patch(current) : mergeValue(current, patch);

export const composeConfig = (base, ...patches) => patches.reduce(applyPatch, base);
