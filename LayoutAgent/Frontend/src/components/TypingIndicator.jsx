export default function TypingIndicator() {
  return (
    <div className="flex gap-3 animate-fade-in">
      <div className="w-8 h-8 rounded-full bg-white border border-ink-200 flex items-center justify-center text-xs font-display font-bold text-brand-700 flex-shrink-0 shadow-soft">
        AI
      </div>
      <div className="bg-white border border-ink-200 rounded-2xl rounded-tl-sm px-5 py-3.5 flex items-center gap-1.5 shadow-soft">
        {[0, 0.18, 0.36].map((delay) => (
          <span
            key={delay}
            className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse-dot"
            style={{ animationDelay: `${delay}s` }}
          />
        ))}
      </div>
    </div>
  );
}
