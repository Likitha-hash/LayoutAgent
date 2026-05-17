import { Toaster } from 'react-hot-toast';
import { useEffect, useState } from 'react';
import { LayoutGrid, Code2, RotateCcw, Sparkles, Wifi, WifiOff } from 'lucide-react';
import { useLayoutStore } from './store/layoutStore';
import ChatWindow from './components/ChatWindow';
import ChatInput from './components/ChatInput';
import WireframePreview from './components/WireframePreview';
import JsonViewer from './components/JsonViewer';
import VersionHistory from './components/VersionHistory';
import NodeInspector from './components/NodeInspector';
import { checkHealth } from './api/chatApi';

export default function App() {
  const activePanel = useLayoutStore((s) => s.activePanel);
  const setActivePanel = useLayoutStore((s) => s.setActivePanel);
  const currentVersion = useLayoutStore((s) => s.currentVersion);
  const resetToInitial = useLayoutStore((s) => s.resetToInitial);
  const layout = useLayoutStore((s) => s.layout);

  const rootId = layout?.rootNodes?.[0];
  const artboard = layout?.nodes?.[rootId];

  const [backendOk, setBackendOk] = useState(null);
  useEffect(() => {
    let alive = true;
    checkHealth()
      .then(() => alive && setBackendOk(true))
      .catch(() => alive && setBackendOk(false));
    return () => { alive = false; };
  }, []);

  return (
    <div className="h-screen w-screen flex flex-col bg-app-radial text-ink-800 font-body overflow-hidden">
      {/* Top bar */}
      <header className="h-16 flex-shrink-0 flex items-center justify-between px-6
                         border-b border-ink-200 bg-white/80 backdrop-blur-sm relative z-30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700
                          flex items-center justify-center text-white shadow-lifted">
            <Sparkles size={18} strokeWidth={2.5} />
          </div>
          <div className="flex flex-col leading-tight">
            <div className="flex items-baseline gap-2">
              <span className="font-display font-bold text-base text-ink-900 tracking-tight">LayoutAI</span>
              <span className="text-ink-400 text-[10px] uppercase tracking-widest font-mono">
                Design Agent
              </span>
            </div>
            <span className="text-ink-500 text-[11px]">
              Chat-driven layout transformation
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {artboard && (
            <span className="chip">
              <span className="text-ink-400">canvas</span>
              <span className="text-ink-800 font-semibold">{artboard.width}<span className="text-ink-400 mx-1">×</span>{artboard.height}</span>
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-brand-700 bg-brand-50 border border-brand-200 px-3 py-1.5 rounded-full font-semibold">
            v{currentVersion}
          </span>
          <BackendStatus ok={backendOk} />
          <button
            onClick={resetToInitial}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full
                       bg-white hover:bg-surface-2 text-ink-700 hover:text-ink-900
                       border border-ink-200 hover:border-ink-300 transition-all duration-150 font-medium shadow-soft"
            title="Reset to initial layout"
          >
            <RotateCcw size={12} />
            Reset
          </button>
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden gap-3 p-3">
        {/* Left: Chat panel */}
        <aside className="w-[400px] flex-shrink-0 flex flex-col panel-card overflow-hidden shadow-soft">
          <div className="px-5 py-4 border-b border-ink-200 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-display font-semibold text-ink-900 tracking-tight">Chat</h2>
              <p className="text-[11px] text-ink-500 mt-0.5">
                Describe layout changes in plain English
              </p>
            </div>
            <span className="w-2 h-2 rounded-full bg-accent-emerald shadow-[0_0_0_3px_rgba(16,185,129,0.18)] animate-pulse-dot" />
          </div>
          <ChatWindow />
          <ChatInput />
        </aside>

        {/* Right: Preview + JSON panel */}
        <main className="flex-1 flex flex-col overflow-hidden panel-card shadow-soft">
          {/* Tabs */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-ink-200 bg-white">
            <div className="flex items-center gap-1 p-1 bg-surface-2 rounded-xl">
              <TabButton
                icon={<LayoutGrid size={13} />}
                label="Preview"
                active={activePanel === 'preview'}
                onClick={() => setActivePanel('preview')}
              />
              <TabButton
                icon={<Code2 size={13} />}
                label="JSON"
                active={activePanel === 'json'}
                onClick={() => setActivePanel('json')}
              />
            </div>
            {activePanel === 'preview' && <PreviewLegend />}
          </div>

          {/* Panel content */}
          <div className="flex-1 overflow-hidden relative">
            {activePanel === 'preview' ? (
              <div className="w-full h-full flex flex-col overflow-hidden">
                <div className="flex-1 overflow-hidden relative bg-surface-0 bg-dot-grid bg-grid">
                  <WireframePreview />
                  <NodeInspector />
                </div>
                <VersionHistory />
              </div>
            ) : (
              <JsonViewer />
            )}
          </div>
        </main>
      </div>

      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#ffffff',
            color: '#1e293b',
            border: '1px solid #e4e7ee',
            borderRadius: '12px',
            fontSize: '13px',
            fontFamily: '"DM Sans", sans-serif',
            boxShadow: '0 12px 28px -10px rgba(15, 23, 42, 0.15)',
          },
        }}
      />
    </div>
  );
}

function TabButton({ icon, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium
        transition-all duration-150
        ${active
          ? 'bg-white text-brand-700 shadow-soft'
          : 'text-ink-500 hover:text-ink-800'
        }`}
    >
      {icon}
      {label}
    </button>
  );
}

function PreviewLegend() {
  return (
    <div className="hidden md:flex items-center gap-3 text-[10px] font-mono text-ink-500 uppercase tracking-wider">
      <LegendDot color="#6366f1" label="Image" />
      <LegendDot color="#f59e0b" label="Text" />
      <LegendDot color="#10b981" label="Shape" />
    </div>
  );
}

function LegendDot({ color, label }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: color }} />
      <span>{label}</span>
    </div>
  );
}

function BackendStatus({ ok }) {
  if (ok === null) return null;
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[10px] font-mono px-2.5 py-1.5 rounded-full border font-semibold
        ${ok
          ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
          : 'text-rose-700 bg-rose-50 border-rose-200'
        }`}
      title={ok ? 'Backend reachable' : 'Backend unreachable'}
    >
      {ok ? <Wifi size={10} /> : <WifiOff size={10} />}
      {ok ? 'API' : 'Offline'}
    </span>
  );
}
