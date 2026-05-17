import { sanitizeLayout } from './layoutValidator.js';

export const ASPECT_PRESETS = {
  '1:1': { width: 1080, height: 1080, label: '1:1 square' },
  '9:16': { width: 1080, height: 1920, label: '9:16 vertical' },
  '16:9': { width: 1920, height: 1080, label: '16:9 landscape' },
  '4:5': { width: 1080, height: 1350, label: '4:5 portrait' },
};

/** Fast path: aspect-ratio-only requests (no LLM, avoids truncated JSON). */
export function tryAspectRatioTransform(layout, userMessage) {
  const msg = userMessage.trim().toLowerCase();
  if (!/(convert|change|resize|make|switch|to)\b/.test(msg) && !/\b(9:16|16:9|1:1|4:5|story|square)\b/.test(msg)) {
    return null;
  }
  if (/\b(move|color|font|bigger|smaller|headline|badge|italic|bold|orange|red|blue|hide|show)\b/.test(msg)) {
    return null;
  }

  let preset = null;
  if (/9\s*:\s*16|9:16|\bstory\b|\bvertical\b|\breels?\b|\btiktok\b/.test(msg)) preset = ASPECT_PRESETS['9:16'];
  else if (/16\s*:\s*9|16:9|\blandscape\b|\byoutube\b/.test(msg)) preset = ASPECT_PRESETS['16:9'];
  else if (/4\s*:\s*5|4:5/.test(msg)) preset = ASPECT_PRESETS['4:5'];
  else if (/1\s*:\s*1|1:1|\bsquare\b|\binstagram post\b/.test(msg)) preset = ASPECT_PRESETS['1:1'];
  else return null;

  const updatedLayout = applyArtboardResize(layout, preset.width, preset.height);
  const rootId = updatedLayout.rootNodes[0];
  return {
    explanation: `Converted the artboard to ${preset.label} (${preset.width}×${preset.height}). All elements were repositioned using their normalized coordinates.`,
    updatedLayout,
    changedNodeIds: updatedLayout.nodes[rootId].children.slice(),
    operationType: 'resize_artboard',
  };
}

export function applyArtboardResize(layout, newWidth, newHeight) {
  const out = structuredClone(layout);
  const rootId = out.rootNodes[0];
  const artboard = out.nodes[rootId];

  artboard.width = newWidth;
  artboard.height = newHeight;
  artboard.x = 0;
  artboard.y = 0;
  artboard.nx = 0;
  artboard.ny = 0;
  artboard.nw = 1;
  artboard.nh = 1;

  for (const childId of artboard.children) {
    const node = out.nodes[childId];
    if (!node) continue;

    const nx = typeof node.nx === 'number' ? node.nx : node.x / artboard.width;
    const ny = typeof node.ny === 'number' ? node.ny : node.y / artboard.height;
    const nw = typeof node.nw === 'number' ? node.nw : node.width / artboard.width;
    const nh = typeof node.nh === 'number' ? node.nh : node.height / artboard.height;

    node.nx = nx;
    node.ny = ny;
    node.nw = nw;
    node.nh = nh;
    node.x = nx * newWidth;
    node.y = ny * newHeight;
    node.width = nw * newWidth;
    node.height = nh * newHeight;

    if (node.type === 'text' && typeof node.fontSizeRatio === 'number') {
      if (!node.style) node.style = { visual: {} };
      if (!node.style.visual) node.style.visual = {};
      node.style.visual.fontSize = node.fontSizeRatio * newWidth;
    }
  }

  return sanitizeLayout(out);
}

function deepMerge(target, source) {
  if (!source || typeof source !== 'object') return target;
  for (const key of Object.keys(source)) {
    const val = source[key];
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      if (!target[key] || typeof target[key] !== 'object') target[key] = {};
      deepMerge(target[key], val);
    } else {
      target[key] = val;
    }
  }
  return target;
}

/** Apply compact LLM patch or legacy full updatedLayout. */
export function applyLayoutPatch(baseLayout, parsed) {
  if (parsed.updatedLayout?.rootNodes && parsed.updatedLayout?.nodes) {
    return sanitizeLayout(structuredClone(parsed.updatedLayout));
  }

  let out = structuredClone(baseLayout);

  if (parsed.artboard?.width && parsed.artboard?.height) {
    out = applyArtboardResize(out, parsed.artboard.width, parsed.artboard.height);
  }

  if (parsed.nodeUpdates && typeof parsed.nodeUpdates === 'object') {
    for (const [nodeId, patch] of Object.entries(parsed.nodeUpdates)) {
      if (!out.nodes[nodeId]) continue;
      deepMerge(out.nodes[nodeId], patch);
    }
    out = sanitizeLayout(out);
  }

  return out;
}
