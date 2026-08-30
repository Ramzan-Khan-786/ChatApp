import { useRef, useCallback } from 'react';
import { Send, Mic, Smile, Paperclip, X } from 'lucide-react';
import './MessageInput.css';

export default function MessageInput({
  value,
  onChange,
  onSend,
  disabled,
  isEditing,
  onCancelEdit,
  selectedFiles,
  onFilesChange,
}) {
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (value.trim() || (selectedFiles && selectedFiles.length > 0)) {
          onSend?.();
        }
      }
    },
    [value, onSend, selectedFiles]
  );

  const handleFileSelect = useCallback(
    (e) => {
      const files = Array.from(e.target.files || []);
      if (files.length > 0 && onFilesChange) {
        onFilesChange(files);
      }
      e.target.value = '';
    },
    [onFilesChange]
  );

  const handleRemoveFile = useCallback(
    (index) => {
      if (onFilesChange && selectedFiles) {
        const updated = selectedFiles.filter((_, i) => i !== index);
        onFilesChange(updated);
      }
    },
    [onFilesChange, selectedFiles]
  );

  const handleAttachClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  return (
    <div className="message-input">
      {isEditing && (
        <div className="message-input__edit-banner">
          <span className="message-input__edit-label">Editing message</span>
          <button className="message-input__edit-cancel" onClick={onCancelEdit} aria-label="Cancel edit">
            <X size={16} />
          </button>
        </div>
      )}

      {selectedFiles && selectedFiles.length > 0 && (
        <div className="message-input__file-preview">
          <span className="message-input__file-count">
            {selectedFiles.length} file{selectedFiles.length > 1 ? 's' : ''} selected
          </span>
          {selectedFiles.map((file, idx) => (
            <span key={idx} className="message-input__file-chip">
              {file.name}
              <button
                className="message-input__file-remove"
                onClick={() => handleRemoveFile(idx)}
                aria-label={`Remove ${file.name}`}
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="message-input__row">
        <button className="message-input__icon-btn" aria-label="Add emoji">
          <Smile size={20} />
        </button>
        <button className="message-input__icon-btn" onClick={handleAttachClick} aria-label="Attach file">
          <Paperclip size={20} />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="message-input__file-hidden"
          onChange={handleFileSelect}
        />
        <textarea
          ref={textareaRef}
          className="message-input__textarea"
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message"
          disabled={disabled}
          rows={1}
        />
        {value.trim() || (selectedFiles && selectedFiles.length > 0) ? (
          <button
            className="message-input__send-btn"
            onClick={onSend}
            disabled={disabled}
            aria-label="Send message"
          >
            <Send size={20} />
          </button>
        ) : (
          <button className="message-input__send-btn" disabled={disabled} aria-label="Record voice">
            <Mic size={20} />
          </button>
        )}
      </div>
    </div>
  );
}
