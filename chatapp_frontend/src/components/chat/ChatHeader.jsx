import { Search, MoreVertical, ArrowLeft, RefreshCw, Trash2 } from 'lucide-react';
import './ChatHeader.css';

export default function ChatHeader({ chat, currentUserId, isOnline, onBack, onSearch, onMenu, onDeleteChat, isDeletingChat, socketStatus, socketBadgeTone, onRefreshChats, extraActions }) {
  const name = chat?.selectedTitle || chat?.groupName || 'Chat';
  const subtitle = chat?.selectedSubtitle || (isOnline ? 'online' : 'offline');

  return (
    <div className="chat-header">
      <div className="chat-header__left">
        {onBack && (
          <button className="chat-header__back-btn" onClick={onBack} aria-label="Go back">
            <ArrowLeft size={20} />
          </button>
        )}
        <div className="chat-header__avatar">
          <div className="chat-header__avatar-circle">
            {name.charAt(0).toUpperCase()}
          </div>
        </div>
        <div className="chat-header__info">
          <span className="chat-header__name">{name}</span>
          <span className="chat-header__subtitle">{subtitle}</span>
        </div>
      </div>
      <div className="chat-header__actions">
        {socketStatus && (
          <span className={`chat-header__status chat-header__status--${socketStatus}`}>
            {socketStatus === 'connected' ? 'Live' : socketStatus === 'connecting' ? 'Connecting' : 'Offline'}
          </span>
        )}
        {onRefreshChats && (
          <button className="chat-header__action-btn" onClick={onRefreshChats} aria-label="Refresh chats">
            <RefreshCw size={18} />
          </button>
        )}
        {onSearch && (
          <button className="chat-header__action-btn" onClick={onSearch} aria-label="Search">
            <Search size={20} />
          </button>
        )}
        {extraActions}
        {onDeleteChat && (
          <button
            className="chat-header__action-btn chat-header__action-btn--danger"
            onClick={onDeleteChat}
            disabled={isDeletingChat}
            aria-label="Delete chat"
          >
            <Trash2 size={18} />
          </button>
        )}
        {onMenu && (
          <button className="chat-header__action-btn" onClick={onMenu} aria-label="Menu">
            <MoreVertical size={20} />
          </button>
        )}
      </div>
    </div>
  );
}
