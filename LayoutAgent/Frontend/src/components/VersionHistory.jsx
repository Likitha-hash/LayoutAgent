import { useLayoutStore } from '../store/layoutStore';
import { History, RotateCcw } from 'lucide-react';

export default function VersionHistory() {
  const layoutHistory = useLayoutStore((s) => s.layoutHistory);
  const currentVersion = useLayoutStore((s) => s.currentVersion);
  const restoreVersion = useLayoutStore((s) => s.restoreVersion);

  return (
    <div className="border-t border-ink-200 bg-white">
      <div className="px-4 pt-2.5 pb-1.5 flex items-center justify-between">
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-ink-500 font-mono font-semibold">
          <History size={11} />
          Version History
        </div>
        <span className="text-[10px] text-ink-400 font-mono">
          {layoutHistory.length} version{layoutHistory.length === 1 ? '' : 's'}
        </span>
      </div>
      <div className="flex gap-2 overflow-x-auto px-4 pb-3 pt-1 scrollbar-thin">
        {layoutHistory.map((entry) => {
          const active = entry.version === currentVersion;
          return (
            <button
              key={entry.version}
              onClick={() => restoreVersion(entry.version)}
              className={`flex-shrink-0 text-left px-3 py-2 rounded-xl text-xs font-mono
                border transition-all duration-150 min-w-[120px] max-w-[160px]
                ${active
                  ? 'bg-brand-50 border-brand-300 text-brand-900 shadow-ring-brand'
                  : 'bg-white border-ink-200 text-ink-600 hover:text-ink-900 hover:border-ink-300 hover:bg-surface-2'
                }`}
              title={entry.description}
            >
              <div className="flex items-center gap-1.5 mb-0.5">
                <RotateCcw size={10} />
                <span className="font-semibold">v{entry.version}</span>
              </div>
              <div className="text-ink-500 text-[10px] truncate">
                {entry.description || 'Initial layout'}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
