import { useState, useMemo } from 'react';
import { useLayoutStore } from '../store/layoutStore';
import { Copy, Check, Download } from 'lucide-react';

export default function JsonViewer() {
  const layout = useLayoutStore((s) => s.layout);
  const currentVersion = useLayoutStore((s) => s.currentVersion);
  const [copied, setCopied] = useState(false);

  const jsonStr = useMemo(() => JSON.stringify(layout, null, 2), [layout]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(jsonStr);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  const handleDownload = () => {
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `layout_v${currentVersion}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full bg-surface-2">
      <div className="flex items-center justify-between px-4 py-3 border-b border-ink-200 bg-white">
        <span className="text-xs font-mono text-ink-600">
          layout.json
          <span className="text-ink-300 mx-2">·</span>
          <span className="text-brand-700 font-semibold">v{currentVersion}</span>
        </span>
        <div className="flex gap-2">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg
                       bg-white hover:bg-surface-2 text-ink-700 hover:text-ink-900
                       border border-ink-200 hover:border-ink-300 transition-all duration-150 font-medium shadow-soft"
          >
            {copied ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg
                       bg-white hover:bg-surface-2 text-ink-700 hover:text-ink-900
                       border border-ink-200 hover:border-ink-300 transition-all duration-150 font-medium shadow-soft"
          >
            <Download size={12} />
            Export
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-auto p-4 scrollbar-thin">
        <pre className="text-[11.5px] font-mono text-ink-700 leading-relaxed whitespace-pre">
          <JsonTokenizer json={jsonStr} />
        </pre>
      </div>
    </div>
  );
}

function escapeHtml(s) {
  return s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
}

function JsonTokenizer({ json }) {
  const safe = escapeHtml(json);
  const tokens = safe.replace(
    /(&quot;(?:\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\&])*&quot;(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+\-]?\d+)?)/g,
    (match) => {
      // Light theme tokens
      let cls = 'text-emerald-700';
      if (/^&quot;/.test(match)) {
        cls = /:$/.test(match) ? 'text-brand-700 font-semibold' : 'text-amber-700';
      } else if (/true|false/.test(match)) {
        cls = 'text-violet-700';
      } else if (/null/.test(match)) {
        cls = 'text-rose-700';
      }
      return `<span class="${cls}">${match}</span>`;
    }
  );
  return <span dangerouslySetInnerHTML={{ __html: tokens }} />;
}
