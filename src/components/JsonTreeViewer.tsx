import { useMemo, useState } from 'react';
import './JsonTreeViewer.css';

export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };
export interface JsonTreeViewerProps {
  /** JSON-compatible value to inspect. */ data: JsonValue;
  /** Optional heading displayed above the tree. */ title?: string;
  /** Start expanded through this many nested object/array levels (root is 0). */ initialExpandedDepth?: number;
  /** Show a loading status instead of the tree. */ loading?: boolean;
  /** Show an error message instead of the tree. */ error?: string | null;
  /** Accessible label for the key-search input. */ searchLabel?: string;
}

type Container = Record<string, JsonValue> | JsonValue[];
const isContainer = (value: JsonValue): value is Container => value !== null && typeof value === 'object';
const childEntries = (value: Container): [string, JsonValue][] => Array.isArray(value)
  ? value.map((item, index) => [String(index), item])
  : Object.entries(value);
const pathId = (path: string) => path || '$root';

function collectExpandable(value: JsonValue, depth: number, maxDepth: number, path = ''): string[] {
  if (!isContainer(value)) return [];
  const current = pathId(path);
  const descendants = childEntries(value).flatMap(([key, child]) => collectExpandable(child, depth + 1, maxDepth, path ? `${path}.${key}` : key));
  return depth <= maxDepth ? [current, ...descendants] : descendants;
}
function collectMatches(value: JsonValue, query: string, path = ''): string[] {
  if (!isContainer(value)) return [];
  return childEntries(value).flatMap(([key, child]) => {
    const nextPath = path ? `${path}.${key}` : key;
    const own = key.toLocaleLowerCase().includes(query) ? [pathId(path)] : [];
    return [...own, ...collectMatches(child, query, nextPath)];
  });
}

function Value({ value }: { value: JsonValue }) {
  if (value === null) return <span className="json-value json-null">null</span>;
  if (typeof value === 'string') return <span className="json-value json-string">&quot;{value}&quot;</span>;
  if (typeof value === 'number') return <span className="json-value json-number">{String(value)}</span>;
  if (typeof value === 'boolean') return <span className="json-value json-boolean">{String(value)}</span>;
  return <span className="json-value json-muted">{Array.isArray(value) ? `Array(${value.length})` : `Object(${Object.keys(value).length})`}</span>;
}

export function JsonTreeViewer({ data, title = 'JSON explorer', initialExpandedDepth = 1, loading = false, error = null, searchLabel = 'Search keys' }: JsonTreeViewerProps) {
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(collectExpandable(data, 0, initialExpandedDepth)));
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const matchingPaths = useMemo(() => normalizedQuery ? new Set(collectMatches(data, normalizedQuery)) : null, [data, normalizedQuery]);
  const matchingAncestors = useMemo(() => {
    if (!normalizedQuery) return new Set<string>();
    const paths = new Set<string>();
    const visit = (value: JsonValue, path = '') => {
      if (!isContainer(value)) return;
      childEntries(value).forEach(([key, child]) => {
        const next = path ? `${path}.${key}` : key;
        if (key.toLocaleLowerCase().includes(normalizedQuery)) paths.add(pathId(path));
        visit(child, next);
      });
    };
    visit(data);
    return paths;
  }, [data, normalizedQuery]);

  const toggle = (id: string) => setExpanded(previous => {
    const next = new Set(previous);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  const expandAll = () => setExpanded(new Set(collectExpandable(data, 0, Number.MAX_SAFE_INTEGER)));
  const collapseAll = () => setExpanded(new Set());

  const renderNode = (key: string, value: JsonValue, path: string, depth: number): React.ReactNode => {
    const id = pathId(path);
    const container = isContainer(value);
    const open = expanded.has(id) || (!!normalizedQuery && matchingAncestors.has(id));
    const entries = container ? childEntries(value) : [];
    const keyMatches = !!normalizedQuery && key.toLocaleLowerCase().includes(normalizedQuery);
    if (normalizedQuery && matchingPaths && !keyMatches && !entries.some(([childKey, child]) => {
      const childPath = path ? `${path}.${childKey}` : childKey;
      return (isContainer(child) && (matchingAncestors.has(pathId(childPath)) || collectMatches(child, normalizedQuery, childPath).length > 0)) || childKey.toLocaleLowerCase().includes(normalizedQuery);
    })) return null;
    return <li className="tree-node" key={id}>
      <div className="tree-line" style={{ paddingLeft: `${depth * 18}px` }}>
        {container ? <button className="tree-toggle" type="button" aria-label={`${open ? 'Collapse' : 'Expand'} ${key}`} aria-expanded={open} onClick={() => toggle(id)}>{open ? '▾' : '▸'}</button> : <span className="tree-spacer" aria-hidden="true" />}
        <span className={`tree-key ${keyMatches ? 'matched-key' : ''}`}>{key}</span><span className="tree-colon">:</span>
        {container ? <><Value value={value} /><span className="tree-count">{Array.isArray(value) ? `[${entries.length}]` : `{${entries.length}}`}</span></> : <Value value={value} />}
      </div>
      {container && open && entries.length > 0 && <ul className="tree-children">{entries.map(([childKey, child]) => renderNode(childKey, child, path ? `${path}.${childKey}` : childKey, depth + 1))}</ul>}
      {container && open && entries.length === 0 && <div className="tree-empty" style={{ paddingLeft: `${(depth + 1) * 18 + 22}px` }}>Empty {Array.isArray(value) ? 'array' : 'object'}</div>}
    </li>;
  };

  return <section className="json-viewer" aria-label={title}>
    <header className="viewer-header"><div><p className="eyebrow">DATA INSPECTOR</p><h2>{title}</h2><p className="viewer-subtitle">Explore nested objects and find keys quickly.</p></div><span className="viewer-chip">JSON</span></header>
    <div className="viewer-toolbar"><label className="search-wrap"><span className="sr-only">{searchLabel}</span><span aria-hidden="true">⌕</span><input type="search" aria-label={searchLabel} placeholder="Search keys…" value={query} onChange={event => setQuery(event.target.value)} /><kbd>KEYS</kbd></label><div className="tree-actions"><button type="button" onClick={expandAll} disabled={loading || !!error}>Expand all</button><button type="button" onClick={collapseAll} disabled={loading || !!error}>Collapse all</button></div></div>
    {loading ? <div className="state-panel" role="status"><span className="spinner" />Loading JSON data…</div>
      : error ? <div className="state-panel error-panel" role="alert"><strong>Unable to display data</strong><span>{error}</span></div>
      : !isContainer(data) ? <div className="state-panel error-panel" role="alert">Invalid input: the root value must be an object or array.</div>
      : <div className="tree-panel"><ul className="tree-root">{renderNode(Array.isArray(data) ? 'root' : 'root', data, '', 0)}</ul>{normalizedQuery && matchingPaths?.size === 0 && <div className="no-results" role="status">No keys match “{query.trim()}”. Try another search.</div>}</div>}
    <footer className="viewer-footer"><span><i className="status-dot" /> Local sample data</span><span>FE-060 · Prototype</span></footer>
  </section>;
}
