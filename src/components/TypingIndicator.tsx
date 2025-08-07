export default function TypingIndicator() {
  return (
    <div className="chat-message assistant-message animate-fade-in-up">
      <div className="flex items-center space-x-2">
        <div className="typing-indicator">
          <div className="typing-dot"></div>
          <div className="typing-dot"></div>
          <div className="typing-dot"></div>
        </div>
        <span className="text-sm text-[var(--muted-foreground)]">AI is typing...</span>
      </div>
    </div>
  );
}