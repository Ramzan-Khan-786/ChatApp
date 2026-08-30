import { Avatar } from './Avatar';
import { Search, Settings, SquarePen, User } from 'lucide-react';
import './SidebarHeader.css';

export function SidebarHeader({ user, onNewChat, onSearch, onProfile, onSettings }) {
  return (
    <header className="sidebar-header">
      <div className="sidebar-header__left">
        <Avatar
          src={user?.profilePicture?.url || user?.profilePicture}
          name={user?.name}
          size="md"
        />
      </div>

      <div className="sidebar-header__brand">
        <span className="sidebar-header__brandName">ChatApp</span>
      </div>

      <div className="sidebar-header__actions">
        <button
          type="button"
          className="sidebar-header__btn"
          onClick={onNewChat}
          aria-label="New chat"
        >
          <SquarePen size={20} />
        </button>
        <button
          type="button"
          className="sidebar-header__btn"
          onClick={onSearch}
          aria-label="Search"
        >
          <Search size={20} />
        </button>
        <button
          type="button"
          className="sidebar-header__btn"
          onClick={onProfile}
          aria-label="Profile"
        >
          <User size={20} />
        </button>
        <button
          type="button"
          className="sidebar-header__btn"
          onClick={onSettings}
          aria-label="Settings"
        >
          <Settings size={20} />
        </button>
      </div>
    </header>
  );
}

export default SidebarHeader;
