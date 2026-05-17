import { useState, useRef, useEffect } from 'react';
import { Send, Loader2 } from 'lucide-react';
import { useLayoutAgent } from '../hooks/useLayoutAgent';

export default function ChatInput() {
  const [text, setText] = useState('');
  const { sendMessage, isLoading } = useLayoutAgent();
  const textareaRef = useRef(null);

  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = `${Math.min(ta.scrollHeight, 140)}px`;
  }, [text]);

  const handleSubmit = async () => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;
    setText('');
    await sendMessage(trimmed);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const canSend = text.trim() && !isLoading;

  return (
    <div className="border-t border-ink-200 px-4 py-4 bg-surface-2/50">
      <div className="flex gap-2.5 items-end bg-white border border-ink-200
                      rounded-2xl px-3.5 py-2.5 transition-all duration-200
                      focus-within:border-brand-400 focus-within:shadow-ring-brand">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isLoading ? 'AI is thinking...' : 'Describe a layout change…'}
          disabled={isLoading}
          rows={1}
          className="flex-1 bg-transparent text-ink-900 placeholder-ink-400 resize-none
                     font-body text-sm leading-relaxed outline-none disabled:opacity-60
                     pt-1.5"
          style={{ maxHeight: '140px' }}
        />
        <button
          onClick={handleSubmit}
          disabled={!canSend}
          aria-label="Send message"
          className={`w-9 h-9 rounded-xl flex-shrink-0 flex items-center justify-center
                     transition-all duration-150 active:scale-95
                     ${canSend
                       ? 'bg-brand-500 hover:bg-brand-600 text-white shadow-lifted'
                       : 'bg-surface-3 text-ink-400 cursor-not-allowed'
                     }`}
        >
          {isLoading ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <Send size={15} />
          )}
        </button>
      </div>
      <p className="text-center text-ink-400 text-[10px] mt-2.5 font-mono tracking-wide">
        Powered by Claude Sonnet 4.6 · Enter to send · Shift+Enter for new line
      </p>
    </div>
  );
}
