import { formatDistanceToNow } from 'date-fns';
import { Sparkles } from 'lucide-react';

const OP_LABELS = {
  resize_artboard: 'Resized canvas',
  move_node:       'Moved element',
  resize_node:     'Resized element',
  color_change:    'Changed color',
  font_change:     'Updated font',
  content_change:  'Updated content',
  multi_operation: 'Multiple changes',
};

const OP_TINTS = {
  resize_artboard: 'text-brand-700  bg-brand-50  border-brand-200',
  move_node:       'text-emerald-700 bg-emerald-50 border-emerald-200',
  resize_node:     'text-violet-700  bg-violet-50  border-violet-200',
  color_change:    'text-rose-700    bg-rose-50    border-rose-200',
  font_change:     'text-amber-700   bg-amber-50   border-amber-200',
  content_change:  'text-sky-700     bg-sky-50     border-sky-200',
  multi_operation: 'text-amber-800   bg-amber-50   border-amber-200',
};

export default function MessageBubble({ message }) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex gap-3 animate-slide-in ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      <div
        className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-display font-bold
          ${isUser
            ? 'bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lifted'
            : 'bg-white border border-ink-200 text-brand-700 shadow-soft'
          }`}
      >
        {isUser ? 'U' : 'AI'}
      </div>

      <div className={`max-w-[85%] flex flex-col gap-1.5 ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className={`px-4 py-2.5 rounded-2xl text-sm font-body leading-relaxed shadow-soft
            ${isUser
              ? 'bg-brand-500 text-white rounded-tr-sm'
              : message.isError
              ? 'bg-rose-50 border border-rose-200 text-rose-800 rounded-tl-sm'
              : 'bg-white border border-ink-200 text-ink-800 rounded-tl-sm'
            }`}
        >
          {message.content}
        </div>

        {!isUser && message.operationType && OP_LABELS[message.operationType] && (
          <div className="flex items-center gap-2 px-1">
            <span
              className={`inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-md border font-mono font-semibold
                ${OP_TINTS[message.operationType] || 'text-ink-600 bg-surface-2 border-ink-200'}`}
            >
              <Sparkles size={9} />
              {OP_LABELS[message.operationType]}
            </span>
            {message.version && (
              <span className="text-[10px] text-ink-400 font-mono">
                v{message.version}
              </span>
            )}
          </div>
        )}

        <span className="text-[10px] text-ink-400 px-1 font-mono">
          {formatDistanceToNow(new Date(message.ts), { addSuffix: true })}
        </span>
      </div>
    </div>
  );
}
