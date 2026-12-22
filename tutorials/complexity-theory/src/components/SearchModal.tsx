import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, FileText, Search, X } from 'lucide-react';
import { getAllLoadedDocs } from '../data/content';
import { GUIDE_MAP, MODULE_MAP } from '../data/course';
import { stripMarkdownForSearch } from '../lib/markdown';
import type { ActiveRoute } from './Sidebar';

interface SearchResult {
  kind: 'module' | 'guide';
  id: string;
  label: string;
  title: string;
  snippet: string;
}

export function SearchModal({
  open,
  onClose,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (r: ActiveRoute) => void;
}) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const index = useMemo(() => {
    return getAllLoadedDocs().map((doc) => {
      const meta = doc.kind === 'module' ? MODULE_MAP[doc.id] : GUIDE_MAP[doc.id];
      return {
        kind: doc.kind,
        id: doc.id,
        label: doc.kind === 'module' ? (MODULE_MAP[doc.id]?.code ?? doc.id) : '参考',
        title: meta?.title ?? doc.id,
        plain: stripMarkdownForSearch(doc.content),
        lower: `${meta?.title ?? ''} ${stripMarkdownForSearch(doc.content)}`.toLowerCase(),
      };
    });
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return index.slice(0, 8).map((item) => ({
        kind: item.kind,
        id: item.id,
        label: item.label,
        title: item.title,
        snippet: item.plain.slice(0, 120) + (item.plain.length > 120 ? '…' : ''),
      }));
    }
    const out: SearchResult[] = [];
    for (const item of index) {
      const pos = item.lower.indexOf(q);
      if (pos === -1) continue;
      const bodyPos = item.plain.toLowerCase().indexOf(q);
      const start = Math.max(0, (bodyPos === -1 ? 0 : bodyPos) - 36);
      const end = Math.min(item.plain.length, start + 130);
      const snippet =
        (start > 0 ? '…' : '') +
        item.plain.slice(start, end) +
        (end < item.plain.length ? '…' : '');
      out.push({
        kind: item.kind,
        id: item.id,
        label: item.label,
        title: item.title,
        snippet,
      });
    }
    return out;
  }, [index, query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4">
      <div className="fixed inset-0 bg-black/45 backdrop-blur-[2px]" onClick={onClose} />
      <div
        className="relative w-full max-w-[600px] rounded-2xl border shadow-2xl overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
        }}
      >
        <div
          className="flex items-center gap-2.5 px-4 py-3 border-b"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--text-tertiary)' }} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索定理、算法、论文或复杂性类（例如 SETH、Sum-Check、TC0、LWE）…"
            className="flex-1 bg-transparent outline-none text-[0.94rem]"
            style={{ color: 'var(--text-ink)' }}
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded hover:opacity-70 cursor-pointer"
            style={{ color: 'var(--text-tertiary)' }}
            aria-label="关闭搜索"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="max-h-[58vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-10 text-center text-[0.88rem]" style={{ color: 'var(--text-tertiary)' }}>
              没有找到匹配 “{query}” 的内容
            </div>
          ) : (
            results.map((r) => (
              <button
                key={`${r.kind}-${r.id}`}
                type="button"
                onClick={() => {
                  onSelect({ kind: r.kind, id: r.id });
                  onClose();
                }}
                className="w-full text-left p-3 rounded-xl flex items-start gap-3 transition-colors cursor-pointer"
                style={{ color: 'var(--text-ink)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--bg-muted)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <span
                  className="mt-0.5 shrink-0 p-1.5 rounded-lg"
                  style={{
                    backgroundColor:
                      r.kind === 'module' ? 'var(--accent-indigo-soft)' : 'var(--accent-teal-soft)',
                    color: r.kind === 'module' ? 'var(--accent-indigo)' : 'var(--accent-teal)',
                  }}
                >
                  {r.kind === 'module' ? (
                    <BookOpen className="w-3.5 h-3.5" />
                  ) : (
                    <FileText className="w-3.5 h-3.5" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="font-mono-code text-[11px] font-bold"
                      style={{ color: 'var(--text-tertiary)' }}
                    >
                      {r.label}
                    </span>
                    <span className="text-[0.9rem] font-semibold truncate">{r.title}</span>
                  </div>
                  <p
                    className="text-[0.8rem] line-clamp-2 mt-0.5 m-0 leading-relaxed"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {r.snippet}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
