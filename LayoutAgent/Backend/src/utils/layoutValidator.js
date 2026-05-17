export function validateLayout(layout) {
  if (!layout || typeof layout !== 'object') {
    throw new Error('Layout must be an object');
  }
  if (!Array.isArray(layout.rootNodes) || layout.rootNodes.length === 0) {
    throw new Error('layout.rootNodes must be a non-empty array');
  }
  if (!layout.nodes || typeof layout.nodes !== 'object') {
    throw new Error('layout.nodes must be an object');
  }

  const rootId = layout.rootNodes[0];
  const root = layout.nodes[rootId];
  if (!root) throw new Error(`Root node "${rootId}" not found in nodes`);
  if (root.type !== 'artboard') throw new Error('Root node must be of type "artboard"');
  if (!Array.isArray(root.children)) throw new Error('Artboard must have a children array');
  if (typeof root.width !== 'number' || typeof root.height !== 'number') {
    throw new Error('Artboard must have numeric width and height');
  }
  if (root.width <= 0 || root.height <= 0) {
    throw new Error('Artboard dimensions must be positive');
  }

  for (const childId of root.children) {
    if (!layout.nodes[childId]) {
      throw new Error(`Child node "${childId}" referenced but not found in nodes`);
    }
  }

  return true;
}

export function sanitizeLayout(layout) {
  const rootId = layout.rootNodes[0];
  const artboard = layout.nodes[rootId];
  const aw = artboard.width;
  const ah = artboard.height;

  for (const childId of artboard.children) {
    const node = layout.nodes[childId];
    if (!node) continue;

    if (typeof node.x === 'number') node.nx = node.x / aw;
    if (typeof node.y === 'number') node.ny = node.y / ah;
    if (typeof node.width === 'number') node.nw = node.width / aw;
    if (typeof node.height === 'number') node.nh = node.height / ah;

    if (
      node.type === 'text' &&
      node.style &&
      node.style.visual &&
      typeof node.style.visual.fontSize === 'number'
    ) {
      node.fontSizeRatio = node.style.visual.fontSize / aw;
    }
  }

  return layout;
}
