import { ChatListItem } from './ChatListItem';
import { MessageSquare } from 'lucide-react';
import './ChatList.css';

const resolveChatId = (chat) => chat?.chatId || chat?._id || chat?.id || '';

export function ChatList({
  chats = [],
  selectedChatId = '',
  onSelectChat,
  currentUserId,
  isLoading = false,
  error = '',
  onlineUserIds,
}) {
  if (isLoading) {
    return (
      <div className="chat-list chat-list--empty">
        <p className="chat-list__message">Loading chats...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="chat-list chat-list--empty">
        <p className="chat-list__message chat-list__message--error">{error}</p>
      </div>
    );
  }

  if (chats.length === 0) {
    return (
      <div className="chat-list chat-list--empty">
        <MessageSquare size={40} className="chat-list__emptyIcon" />
        <p className="chat-list__message">No conversations yet</p>
        <p className="chat-list__hint">Start a new chat to begin messaging.</p>
      </div>
    );
  }

  return (
    <div className="chat-list">
      {chats.map((chat) => (
        <ChatListItem
          key={resolveChatId(chat)}
          chat={chat}
          isActive={resolveChatId(chat) === selectedChatId}
          onClick={() => onSelectChat(resolveChatId(chat))}
          currentUserId={currentUserId}
          onlineUserIds={onlineUserIds}
        />
      ))}
    </div>
  );
}

export default ChatList;
