import { useLayoutStore } from '../store/layoutStore';
import { X, Box, Type, Image as ImageIcon, Shapes } from 'lucide-react';

const TYPE_ICON = {
  text: Type,
  image: ImageIcon,
  shape: Shapes,
  artboard: Box,
};

export default function NodeInspector() {
  const layout = useLayoutStore((s) => s.layout);
  const selectedNodeId = useLayoutStore((s) => s.selectedNodeId);
  const setSelectedNode = useLayoutStore((s) => s.setSelectedNode);

  if (!selectedNodeId || !layout?.nodes[selectedNodeId]) return null;
  const node = layout.nodes[selectedNodeId];
  const Icon = TYPE_ICON[node.type] || Box;
  const v = node.style?.visual || {};

  return (
    <div className="absolute bottom-4 right-4 w-72 bg-white border border-ink-200
                    rounded-2xl p-4 shadow-panel text-xs font-mono animate-slide-in z-20">
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-ink-200">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-brand-50 border border-brand-200 flex items-center justify-center flex-shrink-0">
            <Icon size={13} className="text-brand-700" />
          </div>
          <div className="min-w-0">
            <div className="text-ink-900 font-display font-semibold text-xs truncate">{node.name}</div>
            <div className="text-ink-400 text-[10px] uppercase tracking-wider">{node.type}</div>
          </div>
        </div>
        <button
          onClick={() => setSelectedNode(null)}
          className="text-ink-400 hover:text-ink-800 hover:bg-surface-2 rounded-md p-1 transition-colors"
        >
          <X size={14} />
        </button>
      </div>

      <div className="space-y-1.5 text-ink-600">
        <Row label="ID"    value={node.id} mono small />
        <Row label="X"     value={`${Math.round(node.x ?? 0)}px (${(node.nx ?? 0).toFixed(3)})`} />
        <Row label="Y"     value={`${Math.round(node.y ?? 0)}px (${(node.ny ?? 0).toFixed(3)})`} />
        <Row label="W"     value={`${Math.round(node.width ?? 0)}px (${(node.nw ?? 0).toFixed(3)})`} />
        <Row label="H"     value={`${Math.round(node.height ?? 0)}px (${(node.nh ?? 0).toFixed(3)})`} />

        {node.type === 'text' && (
          <>
            <Row label="Size" value={`${v.fontSize ?? '-'}px / ${v.fontWeight ?? '-'}`} />
            {v.fontStyle && v.fontStyle !== 'normal' && (
              <Row label="Style" value={v.fontStyle} />
            )}
            {v.color?.value && (
              <Row
                label="Color"
                value={
                  <span className="flex items-center gap-1.5">
                    <span
                      className="w-3 h-3 rounded ring-1 ring-ink-200"
                      style={{ backgroundColor: v.color.value }}
                    />
                    {v.color.value}
                  </span>
                }
              />
            )}
          </>
        )}

        {node.type === 'shape' && v.fill?.value && (
          <Row
            label="Fill"
            value={
              <span className="flex items-center gap-1.5">
                <span
                  className="w-3 h-3 rounded ring-1 ring-ink-200"
                  style={{ backgroundColor: v.fill.value }}
                />
                {v.fill.value}
              </span>
            }
          />
        )}

        {node.data?.content && (
          <Row label="Text" value={`"${String(node.data.content).slice(0, 32)}"`} />
        )}
      </div>
    </div>
  );
}

function Row({ label, value, mono, small }) {
  return (
    <div className="flex gap-2 items-start">
      <span className="text-ink-400 w-12 flex-shrink-0">{label}</span>
      <span className={`text-ink-800 truncate flex-1 ${small ? 'text-[10px]' : ''} ${mono ? 'font-mono' : ''}`}>
        {value}
      </span>
    </div>
  );
}
