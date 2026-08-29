import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { useSession } from '../../context/SessionContext';

const navItems = [
  { label: 'Messages', to: '/app' },
  { label: 'Search', to: '/app/search' },
  { label: 'Profile', to: '/app/profile' },
];

export default function WorkspaceLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useSession();
  const [theme, setTheme] = useState(() => window.localStorage.getItem('chatapp.theme') || 'light');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem('chatapp.theme', theme);
  }, [theme]);

  const displayName = useMemo(() => user?.name || user?.username || 'You', [user]);

  const handleLogout = async () => {
    await logout();
    navigate('/auth', { replace: true });
  };

  return (
    <div className="workspace-shell">
      <header className="workspace-toolbar">
        <div className="workspace-toolbar__brandWrap">
          <span className="workspace-toolbar__brandMark">C</span>
          <div>
            <span className="workspace-toolbar__brand">ChatApp</span>
            <span className="workspace-toolbar__subbrand">Private messages</span>
          </div>
        </div>

        <nav className="workspace-toolbar__nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `workspace-toolbar__navItem ${isActive || (item.to === '/app' && location.pathname === '/app') ? 'workspace-toolbar__navItem--active' : ''}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="workspace-toolbar__actions">
          <div className="workspace-toolbar__userChip" title={displayName}>
            <span className="workspace-toolbar__avatar">{displayName.charAt(0).toUpperCase()}</span>
            <span>{displayName}</span>
          </div>
          <button
            type="button"
            onClick={() => setTheme((current) => (current === 'light' ? 'dark' : 'light'))}
            className="workspace-toolbar__theme"
            aria-label="Toggle color theme"
          >
            {theme === 'light' ? 'Dark' : 'Light'}
          </button>
          <button type="button" onClick={() => void handleLogout()} className="workspace-toolbar__logout">
            Log out
          </button>
        </div>
      </header>
      <Outlet />
    </div>
  );
}
