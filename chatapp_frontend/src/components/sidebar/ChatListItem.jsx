import { Avatar } from './Avatar';
import './ChatListItem.css';

const resolveChatId = (chat) => chat?.chatId || chat?._id || chat?.id || '';

function formatTime(value) {
  if (!value) return '';
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
}

function getPeerUser(chat, currentUserId) {
  if (!chat || chat.isGroup) return null;
  if (chat.user) return chat.user;

  const peer = chat.participants?.find(
    (participant) => {
      const pid = participant?._id || participant?.id || participant;
      return String(pid) !== String(currentUserId);
    }
  );
  return peer || null;
}

function getDisplayInfo(chat, currentUserId) {
  if (chat.isGroup) {
    return {
      name: chat.groupName || 'Group chat',
      avatar: chat.groupAvatar?.url || chat.groupAvatar,
      username: `${chat.participants?.length || 0} members`,
    };
  }

  const peer = getPeerUser(chat, currentUserId);
  if (peer) {
    return {
      name: peer.name || peer.username || 'Direct chat',
      avatar: peer.profilePicture?.url || peer.profilePicture,
      username: peer.username ? `@${peer.username}` : '',
    };
  }

  return {
    name: 'Direct chat',
    avatar: null,
    username: '',
  };
}

export function ChatListItem({ chat, isActive = false, onClick, currentUserId, onlineUserIds }) {
  const chatId = resolveChatId(chat);
  const { name, avatar, username } = getDisplayInfo(chat, currentUserId);
  const lastMessage = chat?.lastMessage?.content || '';
  const timestamp = formatTime(chat?.lastActivity);
  const unread = chat?.unreadCount || 0;

  const peer = getPeerUser(chat, currentUserId);
  const peerId = peer?._id || peer?.id;
  const isOnline = onlineUserIds && peerId ? onlineUserIds.has(String(peerId)) : false;

  return (
    <button
      type="button"
      className={`chat-list-item ${isActive ? 'chat-list-item--active' : ''}`}
      onClick={onClick}
    >
      <Avatar
        src={avatar}
        name={name}
        size="md"
        isOnline={isOnline}
      />

      <div className="chat-list-item__body">
        <div className="chat-list-item__top">
          <span className="chat-list-item__name">{name}</span>
          <span className="chat-list-item__time">{timestamp}</span>
        </div>
        <div className="chat-list-item__bottom">
          <span className="chat-list-item__preview">{lastMessage || 'No messages yet'}</span>
          {unread > 0 && (
            <span className="chat-list-item__badge">{unread}</span>
          )}
        </div>
      </div>
    </button>
  );
}

export default ChatListItem;
