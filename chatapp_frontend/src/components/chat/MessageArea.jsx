import { useEffect, useRef, useCallback } from 'react';
import MessageBubble from './MessageBubble';
import './MessageArea.css';

function formatDateSeparator(dateString) {
  const date = new Date(dateString);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return date.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
}

function shouldShowDateSeparator(messages, index) {
  if (index === 0) return true;
  const current = new Date(messages[index].createdAt).toDateString();
  const prev = new Date(messages[index - 1].createdAt).toDateString();
  return current !== prev;
}

function TypingIndicator({ label }) {
  if (!label) return null;
  return (
    <div className="message-area__typing">
      <div className="message-area__typing-dots">
        <span></span>
        <span></span>
        <span></span>
      </div>
      <span className="message-area__typing-label">{label}</span>
    </div>
  );
}

export default function MessageArea({
  messages,
  currentUserId,
  isLoading,
  hasMore,
  onLoadMore,
  typingLabel,
  onReact,
  onEdit,
  onDelete,
}) {
  const scrollRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleLoadMore = useCallback(() => {
    if (onLoadMore && hasMore) {
      onLoadMore();
    }
  }, [onLoadMore, hasMore]);

  if (isLoading) {
    return (
      <div className="message-area message-area--loading">
        <div className="message-area__spinner"></div>
      </div>
    );
  }

  if (!messages || messages.length === 0) {
    return (
      <div className="message-area message-area--empty">
        <div className="message-area__empty-content">
          <p className="message-area__empty-text">No messages yet</p>
          <p className="message-area__empty-subtext">Start the conversation by sending a message</p>
        </div>
      </div>
    );
  }

  return (
    <div className="message-area" ref={scrollRef}>
      {hasMore && (
        <button className="message-area__load-more" onClick={handleLoadMore}>
          Load older messages
        </button>
      )}
      <div className="message-area__list">
        {messages.map((message, index) => (
          <div key={message._id || message.messageId || index}>
            {shouldShowDateSeparator(messages, index) && (
              <div className="message-area__date-separator">
                <span>{formatDateSeparator(message.createdAt)}</span>
              </div>
            )}
            <MessageBubble
              message={message}
              isOwn={typeof message.sender === 'object' ? message.sender._id === currentUserId : message.sender === currentUserId}
              senderName={typeof message.sender === 'object' ? message.sender.displayName || message.sender.name || message.sender.username : undefined}
              onReact={onReact}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          </div>
        ))}
      </div>
      <TypingIndicator label={typingLabel} />
      <div ref={bottomRef}></div>
    </div>
  );
}
