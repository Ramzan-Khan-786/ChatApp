import { Pencil, Trash2 } from 'lucide-react';
import './MessageBubble.css';

function formatTime(dateString) {
  const date = new Date(dateString);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function StatusIndicator({ status }) {
  if (!status) return null;
  return <span className={`message-bubble__status message-bubble__status--${status}`}>{status}</span>;
}

export default function MessageBubble({ message, isOwn, senderName, onReact, onEdit, onDelete }) {
  const { _id, messageId, content, attachments = [], reactions = [], status, createdAt, edited } = message;

  return (
    <div className={`message-bubble ${isOwn ? 'message-bubble--own' : 'message-bubble--other'}`}>
      <div className="message-bubble__content">
        {!isOwn && senderName && (
          <span className="message-bubble__sender">{senderName}</span>
        )}
        <div className="message-bubble__text">
          {content}
          <span className="message-bubble__meta">
            <span className="message-bubble__time">{formatTime(createdAt)}</span>
            {edited && <span className="message-bubble__edited">(edited)</span>}
            {isOwn && <StatusIndicator status={status} />}
          </span>
        </div>

        {attachments.length > 0 && (
          <div className="message-bubble__attachments">
            {attachments.map((att, idx) => (
              <a
                key={idx}
                href={att.url}
                target="_blank"
                rel="noopener noreferrer"
                className="message-bubble__attachment-link"
              >
                {att.name || `Attachment ${idx + 1}`}
              </a>
            ))}
          </div>
        )}

        {reactions.length > 0 && (
          <div className="message-bubble__reactions">
            {reactions.map((reaction, idx) => (
              <button
                key={idx}
                className="message-bubble__reaction-pill"
                onClick={() => onReact?.(message, reaction.emoji)}
                aria-label={`React with ${reaction.emoji}`}
              >
                <span>{reaction.emoji}</span>
                {reaction.count > 1 && <span className="message-bubble__reaction-count">{reaction.count}</span>}
              </button>
            ))}
          </div>
        )}

        {isOwn && (
          <div className="message-bubble__actions">
            <button
              className="message-bubble__action-btn"
              onClick={() => onEdit?.(message)}
              aria-label="Edit message"
            >
              <Pencil size={14} />
            </button>
            <button
              className="message-bubble__action-btn message-bubble__action-btn--delete"
              onClick={() => onDelete?.(message)}
              aria-label="Delete message"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
