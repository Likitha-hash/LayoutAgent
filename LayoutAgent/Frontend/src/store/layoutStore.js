import { create } from 'zustand';
import initialLayout from '../data/initialLayout.json';

const HIGHLIGHT_DURATION_MS = 2200;

export const useLayoutStore = create((set, get) => ({
  layout: initialLayout,
  layoutHistory: [
    { layout: initialLayout, description: 'Initial layout', version: 1, ts: new Date().toISOString() },
  ],
  currentVersion: 1,
  changedNodeIds: [],

  sessionId: null,
  sessions: [],

  activePanel: 'preview',
  selectedNodeId: null,
  highlightedNodeIds: [],

  setLayout: (layout, description = '', changedIds = [], version = null) => {
    const history = get().layoutHistory;
    const v = version || history.length + 1;
    set({
      layout,
      changedNodeIds: changedIds,
      currentVersion: v,
      layoutHistory: [
        ...history,
        { layout, description, version: v, ts: new Date().toISOString() },
      ],
      highlightedNodeIds: changedIds,
    });
    setTimeout(() => {
      const cur = get().highlightedNodeIds;
      if (cur === changedIds || cur.every((id, i) => id === changedIds[i])) {
        set({ highlightedNodeIds: [] });
      }
    }, HIGHLIGHT_DURATION_MS);
  },

  restoreVersion: (version) => {
    const entry = get().layoutHistory.find((h) => h.version === version);
    if (entry) {
      set({ layout: entry.layout, currentVersion: version, changedNodeIds: [] });
    }
  },

  setSessionId: (id) => set({ sessionId: id }),
  setSessions: (sessions) => set({ sessions }),
  setActivePanel: (panel) => set({ activePanel: panel }),
  setSelectedNode: (id) => set({ selectedNodeId: id }),

  resetToInitial: () =>
    set({
      layout: initialLayout,
      layoutHistory: [
        { layout: initialLayout, description: 'Initial layout', version: 1, ts: new Date().toISOString() },
      ],
      currentVersion: 1,
      changedNodeIds: [],
      highlightedNodeIds: [],
      selectedNodeId: null,
      sessionId: null,
    }),
}));
