import { SidebarHeader } from './SidebarHeader';
import { SearchBar } from './SearchBar';
import { ChatList } from './ChatList';
import './Sidebar.css';

export function Sidebar({
  user,
  chats,
  selectedChatId,
  onSelectChat,
  searchQuery,
  onSearchChange,
  currentUserId,
  isLoading,
  error,
  onNewChat,
  onOpenSearch,
  onOpenProfile,
  onOpenSettings,
  onlineUserIds,
}) {
  return (
    <aside className="sidebar">
      <SidebarHeader
        user={user}
        onNewChat={onNewChat}
        onSearch={onOpenSearch}
        onProfile={onOpenProfile}
        onSettings={onOpenSettings}
      />
      <SearchBar
        value={searchQuery}
        onChange={onSearchChange}
      />
      <ChatList
        chats={chats}
        selectedChatId={selectedChatId}
        onSelectChat={onSelectChat}
        currentUserId={currentUserId}
        isLoading={isLoading}
        error={error}
        onlineUserIds={onlineUserIds}
      />
    </aside>
  );
}

export default Sidebar;
