import ChatHeader from './ChatHeader';
import MessageArea from './MessageArea';
import MessageInput from './MessageInput';
import EmptyChatState from './EmptyChatState';
import './ChatWindow.css';

export default function ChatWindow({
  chat,
  messages,
  currentUserId,
  isOnline,
  isLoading,
  hasMore,
  onLoadMore,
  typingLabel,
  composer,
  onComposerChange,
  onSend,
  onReact,
  onEdit,
  onDelete,
  onBack,
  disabled,
  isEditing,
  onCancelEdit,
  selectedFiles,
  onFilesChange,
  threadError,
  onDeleteChat,
  isDeletingChat,
  socketStatus,
  socketBadgeTone,
  onRefreshChats,
  onSearch,
  onProfile,
}) {
  if (!chat) {
    return (
      <div className="chat-window">
        <EmptyChatState />
      </div>
    );
  }

  return (
    <div className="chat-window">
      <ChatHeader
        chat={chat}
        currentUserId={currentUserId}
        isOnline={isOnline}
        onBack={onBack}
        onSearch={onSearch}
        onMenu={() => {}}
        onDeleteChat={onDeleteChat}
        isDeletingChat={isDeletingChat}
        socketStatus={socketStatus}
        socketBadgeTone={socketBadgeTone}
        onRefreshChats={onRefreshChats}
        extraActions={onProfile ? (
          <button className="chat-header__action-btn" onClick={onProfile} aria-label="Profile">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </button>
        ) : null}
      />
      {threadError ? (
        <div className="chat-window__error">{threadError}</div>
      ) : null}
      <MessageArea
        messages={messages}
        currentUserId={currentUserId}
        isLoading={isLoading}
        hasMore={hasMore}
        onLoadMore={onLoadMore}
        typingLabel={typingLabel}
        onReact={onReact}
        onEdit={onEdit}
        onDelete={onDelete}
      />
      <MessageInput
        value={composer}
        onChange={onComposerChange}
        onSend={onSend}
        disabled={disabled}
        isEditing={isEditing}
        onCancelEdit={onCancelEdit}
        selectedFiles={selectedFiles}
        onFilesChange={onFilesChange}
      />
    </div>
  );
}
