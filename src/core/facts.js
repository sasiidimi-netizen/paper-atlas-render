// Resolve visible/spoken fact tokens from one script.figures source object.
const TOKEN = /\{\{([A-Za-z0-9_]+)\.(spoken|display|unit)\}\}/g;
export function resolveFactTokens(source) {
  const script = structuredClone(source);
  const resolve = (value) => String(value).replace(TOKEN, (_match, id, field) => {
    const fact = script.figures?.[id];
    if (!fact || fact[field] == null) throw new Error(`Missing script.figures.${id}.${field}`);
    return field === 'unit' ? String(fact.unit).toUpperCase() : String(fact[field]);
  });
  script.lines = (script.lines || []).map(line => ({ ...line, text: resolve(line.text), ...(line.caps ? { caps: resolve(line.caps) } : {}) }));
  return script;
}
