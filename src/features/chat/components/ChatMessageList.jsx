import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export function ChatMessageList({ messages, loading, scrollRef }) {
  return (
    <div className="aicb-scroll" ref={scrollRef}>
      {messages.map((message) => (
        <div key={message.id} className={`aicb-row ${message.role === 'user' ? 'is-user' : 'is-model'}`}>
          <div className={`aicb-bubble ${message.role === 'user' ? 'user' : 'model'} ${message.error ? 'error' : ''}`}>
            {message.role === 'model' ? (
              <div className="aicb-markdown">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.text}</ReactMarkdown>
              </div>
            ) : (
              <span className="aicb-text">{message.text}</span>
            )}
            <span className="aicb-time">{message.time}</span>
          </div>
        </div>
      ))}

      {loading && (
        <div className="aicb-row is-model">
          <div className="aicb-bubble model typing">
            <span className="dot" />
            <span className="dot" />
            <span className="dot" />
          </div>
        </div>
      )}
    </div>
  );
}
