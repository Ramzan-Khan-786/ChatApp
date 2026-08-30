import { MessageCircle } from 'lucide-react';
import './EmptyChatState.css';

export default function EmptyChatState() {
  return (
    <div className="empty-chat-state">
      <div className="empty-chat-state__content">
        <div className="empty-chat-state__icon-wrapper">
          <MessageCircle size={64} strokeWidth={1.2} />
        </div>
        <h1 className="empty-chat-state__title">Welcome to ChatApp</h1>
        <p className="empty-chat-state__subtitle">Select a conversation to start messaging</p>
      </div>
    </div>
  );
}
