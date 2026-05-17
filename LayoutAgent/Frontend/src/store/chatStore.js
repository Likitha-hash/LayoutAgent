import { create } from 'zustand';

let _id = 0;
const nextId = () => ++_id;

export const useChatStore = create((set) => ({
  messages: [],
  isLoading: false,
  error: null,

  addMessage: (role, content, meta = {}) =>
    set((state) => ({
      messages: [
        ...state.messages,
        {
          id: nextId(),
          role,
          content,
          ts: new Date().toISOString(),
          ...meta,
        },
      ],
    })),

  setLoading: (val) => set({ isLoading: val }),
  setError: (msg) => set({ error: msg }),
  clearError: () => set({ error: null }),
  clearMessages: () => set({ messages: [] }),
}));
