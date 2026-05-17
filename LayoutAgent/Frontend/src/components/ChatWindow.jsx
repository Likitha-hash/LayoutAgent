import { useRef, useEffect } from 'react';
import { useChatStore } from '../store/chatStore';
import { useLayoutAgent } from '../hooks/useLayoutAgent';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import { Wand2 } from 'lucide-react';

const SUGGESTIONS = [
  'Convert this design to 9:16',
  'Move the headline to the top',
  'Make the discount badge bigger',
  'Change the headline color to orange',
];

export default function ChatWindow() {
  const messages = useChatStore((s) => s.messages);
  const isLoading = useChatStore((s) => s.isLoading);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isLoading]);

  return (
    <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5 scrollbar-thin bg-white">
      {messages.length === 0 && <EmptyState />}

      {messages.map((msg) => (
        <MessageBubble key={msg.id} message={msg} />
      ))}

      {isLoading && <TypingIndicator />}

      <div ref={bottomRef} />
    </div>
  );
}

function EmptyState() {
  const { sendMessage, isLoading } = useLayoutAgent();
  return (
    <div className="flex flex-col items-center justify-center h-full gap-5 text-center px-2 py-8 animate-fade-in">
      <div className="relative">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-lifted">
          <Wand2 size={28} className="text-white" />
        </div>
        <div className="absolute -inset-3 bg-brand-300/30 rounded-3xl blur-xl -z-10" />
      </div>

      <div className="space-y-1.5">
        <h3 className="text-ink-900 font-display font-semibold text-lg tracking-tight">
          Transform your layout
        </h3>
        <p className="text-ink-500 text-xs leading-relaxed max-w-[280px]">
          Describe a change in plain English and watch the design update in real time.
        </p>
      </div>

      <div className="flex flex-col gap-2 w-full max-w-xs pt-2">
        <p className="text-[10px] uppercase tracking-widest text-ink-400 font-mono mb-1">
          Try one of these
        </p>
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => sendMessage(s)}
            disabled={isLoading}
            className="text-left text-xs px-3.5 py-2.5 rounded-xl bg-surface-2 hover:bg-white
                       border border-ink-200 hover:border-brand-300 text-ink-700
                       hover:text-ink-900 transition-all duration-200 font-body
                       disabled:opacity-50 disabled:cursor-not-allowed
                       hover:shadow-soft hover:translate-x-0.5"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
