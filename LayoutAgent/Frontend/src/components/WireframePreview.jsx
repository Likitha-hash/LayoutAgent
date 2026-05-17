import { useLayoutStore } from '../store/layoutStore';

const TYPE_TINTS = {
  image:    { bg: 'rgba(99, 102, 241, 0.06)',  border: 'rgba(99, 102, 241, 0.45)' },
  text:     { bg: 'rgba(245, 158, 11, 0.07)',  border: 'rgba(245, 158, 11, 0.45)' },
  shape:    { bg: 'rgba(16, 185, 129, 0.07)',  border: 'rgba(16, 185, 129, 0.45)' },
  artboard: { bg: 'transparent',               border: 'transparent' },
};

export default function WireframePreview() {
  const layout = useLayoutStore((s) => s.layout);
  const highlightedNodeIds = useLayoutStore((s) => s.highlightedNodeIds);
  const selectedNodeId = useLayoutStore((s) => s.selectedNodeId);
  const setSelectedNode = useLayoutStore((s) => s.setSelectedNode);

  if (!layout) return null;

  const rootId = layout.rootNodes[0];
  const artboard = layout.nodes[rootId];
  if (!artboard) return null;

  return (
    <div className="w-full h-full flex items-center justify-center p-8 overflow-hidden">
      <div
        className="relative shadow-panel rounded-2xl overflow-hidden ring-1 ring-ink-200"
        style={{
          aspectRatio: `${artboard.width} / ${artboard.height}`,
          maxWidth: '100%',
          maxHeight: '100%',
          height: 'min(100%, 80vh)',
          width: 'auto',
          backgroundColor: artboard.data?.backgroundColor || '#fff',
          containerType: 'inline-size',
        }}
        onClick={() => setSelectedNode(null)}
      >
        {artboard.children.map((id) => {
          const node = layout.nodes[id];
          if (!node) return null;

          const tint = TYPE_TINTS[node.type] || TYPE_TINTS.image;
          const isHighlighted = highlightedNodeIds.includes(id);
          const isSelected = selectedNodeId === id;
          const isHidden = node.data?.hidden;
          if (isHidden) return null;

          const isCircle =
            node.type === 'shape' && node.data?.shapeType === 'circle';
          const baseRadius = node.style?.visual?.borderRadius || 0;

          const borderStyle = isHighlighted
            ? '2px solid #f59e0b'
            : isSelected
            ? '2px solid #6366f1'
            : `1px dashed ${tint.border}`;

          const boxShadow = isHighlighted
            ? '0 0 0 4px rgba(245,158,11,0.20), 0 8px 24px -6px rgba(245,158,11,0.30)'
            : isSelected
            ? '0 0 0 4px rgba(99,102,241,0.18)'
            : 'none';

          return (
            <div
              key={id}
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedNode(id === selectedNodeId ? null : id);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedNode(id === selectedNodeId ? null : id);
                }
              }}
              title={node.name}
              style={{
                position: 'absolute',
                left:   `${(node.nx ?? 0) * 100}%`,
                top:    `${(node.ny ?? 0) * 100}%`,
                width:  `${(node.nw ?? 0) * 100}%`,
                height: `${(node.nh ?? 0) * 100}%`,
                backgroundColor:
                  node.type === 'image' && node.data?.sourceUrl
                    ? 'transparent'
                    : isCircle
                    ? 'transparent'
                    : tint.bg,
                border: borderStyle,
                borderRadius: isCircle ? '50%' : baseRadius,
                overflow: 'hidden',
                cursor: 'pointer',
                transition: 'border-color 180ms ease, box-shadow 220ms ease, left 280ms ease, top 280ms ease, width 280ms ease, height 280ms ease',
                boxShadow,
                zIndex:
                  node.type === 'text' ? 12 : node.type === 'shape' ? 8 : 4,
                outline: 'none',
              }}
            >
              {node.type === 'image' && node.data?.sourceUrl && (
                <img
                  src={node.data.sourceUrl}
                  alt={node.name}
                  loading="lazy"
                  draggable={false}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: node.data.fit || 'cover',
                    display: 'block',
                  }}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              )}

              {node.type === 'text' && node.data?.content && (
                <TextRender node={node} artboardWidth={artboard.width} />
              )}

              {node.type === 'shape' && (
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    backgroundColor:
                      node.style?.visual?.fill?.value || '#f59e0b',
                    borderRadius: isCircle ? '50%' : baseRadius,
                  }}
                />
              )}

              {isHighlighted && (
                <div
                  style={{
                    position: 'absolute',
                    top: -22,
                    left: 0,
                    background: '#f59e0b',
                    color: '#ffffff',
                    fontSize: 10,
                    fontWeight: 700,
                    padding: '2px 8px',
                    fontFamily: 'JetBrains Mono, monospace',
                    borderRadius: 4,
                    letterSpacing: '0.04em',
                    whiteSpace: 'nowrap',
                    boxShadow: '0 4px 8px -2px rgba(245,158,11,0.4)',
                  }}
                >
                  {node.name}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TextRender({ node, artboardWidth }) {
  const v = node.style?.visual || {};
  const fontSize = v.fontSize || 24;
  const fontCqw = (fontSize / artboardWidth) * 100;

  const isBadge =
    node.name?.toLowerCase().includes('discount') ||
    node.data?.content?.includes('OFF');

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: isBadge ? 'center' : 'flex-start',
        color: v.color?.value || '#fff',
        fontSize: `${fontCqw}cqw`,
        fontWeight: v.fontWeight || 600,
        fontStyle: v.fontStyle || 'normal',
        fontFamily: v.fontFamily || 'sans-serif',
        textAlign: isBadge ? 'center' : 'left',
        padding: '0 0.4cqw',
        lineHeight: 1.1,
        overflow: 'hidden',
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
        letterSpacing: v.fontStyle === 'italic' ? '-0.01em' : '0',
        userSelect: 'none',
      }}
    >
      {node.data.content}
    </div>
  );
}
