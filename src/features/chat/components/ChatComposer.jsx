import { Mic, Send } from 'lucide-react';

export function ChatComposer({
  input,
  loading,
  listening,
  onInputChange,
  onKeyDown,
  onSend,
  onMicStart,
  onMicEnd,
}) {
  return (
    <div className="aicb-inputbar">
      <div className="aicb-input-wrap">
        <textarea
          className="aicb-input"
          rows={1}
          value={input}
          placeholder="Ask in English or বাংলা..."
          onChange={onInputChange}
          onKeyDown={onKeyDown}
          disabled={loading}
        />
      </div>

      <button
        type="button"
        className={`aicb-mic ${listening ? 'active' : ''}`}
        onPointerDown={onMicStart}
        onPointerUp={onMicEnd}
        onPointerLeave={onMicEnd}
        onPointerCancel={onMicEnd}
        onTouchStart={onMicStart}
        onTouchEnd={onMicEnd}
        aria-label="Hold to speak"
        title="Hold to speak"
        disabled={loading}
      >
        <Mic size={18} strokeWidth={2.2} />
      </button>

      <button
        type="button"
        className="aicb-send"
        onClick={onSend}
        disabled={loading || !input.trim()}
        aria-label="Send message"
      >
        <Send size={18} strokeWidth={2.4} />
      </button>
    </div>
  );
}
