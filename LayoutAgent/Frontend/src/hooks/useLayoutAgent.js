import { useCallback } from 'react';
import { useChatStore } from '../store/chatStore';
import { useLayoutStore } from '../store/layoutStore';
import { sendChatMessage } from '../api/chatApi';
import toast from 'react-hot-toast';

export function useLayoutAgent() {
  const messages = useChatStore((s) => s.messages);
  const isLoading = useChatStore((s) => s.isLoading);
  const addMessage = useChatStore((s) => s.addMessage);
  const setLoading = useChatStore((s) => s.setLoading);

  const layout = useLayoutStore((s) => s.layout);
  const sessionId = useLayoutStore((s) => s.sessionId);
  const setLayout = useLayoutStore((s) => s.setLayout);
  const setSessionId = useLayoutStore((s) => s.setSessionId);

  const sendMessage = useCallback(
    async (text) => {
      const trimmed = (text || '').trim();
      if (!trimmed || isLoading) return;

      addMessage('user', trimmed);
      setLoading(true);

      const history = messages.slice(-8).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      try {
        const result = await sendChatMessage({
          message: trimmed,
          layout,
          sessionId,
          history,
        });

        if (!sessionId && result.sessionId) setSessionId(result.sessionId);

        setLayout(
          result.updatedLayout,
          result.explanation,
          result.changedNodeIds,
          result.version
        );

        addMessage('assistant', result.explanation, {
          operationType: result.operationType,
          changedNodeIds: result.changedNodeIds,
          snapshotId: result.snapshotId,
          version: result.version,
        });
      } catch (err) {
        const msg = err.message || 'Something went wrong.';
        addMessage('assistant', msg, { isError: true });
        toast.error(msg);
      } finally {
        setLoading(false);
      }
    },
    [messages, layout, sessionId, isLoading, addMessage, setLoading, setLayout, setSessionId]
  );

  return { sendMessage, isLoading, messages };
}
