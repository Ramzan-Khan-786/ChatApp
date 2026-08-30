import { X, Sun, Moon, LogOut } from 'lucide-react';
import './SettingsPanel.css';

export function SettingsPanel({ theme, onThemeChange, onClose, onLogout }) {
  return (
    <div className="settings-panel-overlay" onClick={onClose}>
      <aside
        className="settings-panel"
        onClick={(e) => e.stopPropagation()}
        aria-label="Settings"
      >
        <header className="settings-panel__header">
          <h2 className="settings-panel__title">Settings</h2>
          <button className="settings-panel__close" onClick={onClose} aria-label="Close panel">
            <X size={20} />
          </button>
        </header>

        <div className="settings-panel__content">
          <section className="settings-panel__section">
            <h3 className="settings-panel__section-title">Appearance</h3>
            <div className="settings-panel__item">
              <div className="settings-panel__item-info">
                <div className="settings-panel__item-icon">
                  {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
                </div>
                <div>
                  <span className="settings-panel__item-label">Theme</span>
                  <p className="settings-panel__item-desc">
                    {theme === 'dark' ? 'Dark mode' : 'Light mode'}
                  </p>
                </div>
              </div>
              <button
                className={`settings-panel__toggle ${theme === 'dark' ? 'settings-panel__toggle--active' : ''}`}
                onClick={() => onThemeChange?.(theme === 'dark' ? 'light' : 'dark')}
                role="switch"
                aria-checked={theme === 'dark'}
                aria-label="Toggle theme"
              >
                <span className="settings-panel__toggle-thumb" />
              </button>
            </div>
          </section>

          <section className="settings-panel__section">
            <h3 className="settings-panel__section-title">Account</h3>
            <button className="settings-panel__item settings-panel__item--button" onClick={onLogout}>
              <div className="settings-panel__item-info">
                <div className="settings-panel__item-icon settings-panel__item-icon--danger">
                  <LogOut size={18} />
                </div>
                <span className="settings-panel__item-label settings-panel__item-label--danger">
                  Log out
                </span>
              </div>
            </button>
          </section>
        </div>
      </aside>
    </div>
  );
}

export default SettingsPanel;
