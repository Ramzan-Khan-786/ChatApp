import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { useSession } from '../../context/SessionContext';
import './WorkspaceLayout.css';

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
        <div className="workspace-toolbar__brand">
          <span className="workspace-toolbar__logo">C</span>
          <span className="workspace-toolbar__name">ChatApp</span>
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
          <button
            type="button"
            onClick={() => setTheme((current) => (current === 'light' ? 'dark' : 'light'))}
            className="workspace-toolbar__theme"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? 'Dark' : 'Light'}
          </button>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="workspace-toolbar__logout"
          >
            Log out
          </button>
        </div>
      </header>
      <main className="workspace-content">
        <Outlet />
      </main>
    </div>
  );
}
