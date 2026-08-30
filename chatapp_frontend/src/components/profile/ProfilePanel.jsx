import { useState, useRef } from 'react';
import { X, Camera, User, Mail, FileText, Lock, Trash2, Check } from 'lucide-react';
import { Avatar } from '../common/Avatar';
import './ProfilePanel.css';

export function ProfilePanel({
  user,
  onClose,
  onUpdateProfile,
  onChangePassword,
  onDeleteAccount,
  onUpdatePicture,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editBio, setEditBio] = useState(user?.bio || '');
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const fileInputRef = useRef(null);

  const handleSaveProfile = () => {
    onUpdateProfile?.({ name: editName, bio: editBio });
    setIsEditing(false);
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) return;
    onChangePassword?.({ currentPassword, newPassword });
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowPasswordForm(false);
  };

  const handlePictureClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpdatePicture?.(file);
    }
  };

  const handleDelete = () => {
    onDeleteAccount?.();
    setShowDeleteConfirm(false);
  };

  return (
    <div className="profile-panel-overlay" onClick={onClose}>
      <aside
        className="profile-panel"
        onClick={(e) => e.stopPropagation()}
        aria-label="Profile"
      >
        <header className="profile-panel__header">
          <h2 className="profile-panel__title">Profile</h2>
          <button className="profile-panel__close" onClick={onClose} aria-label="Close panel">
            <X size={20} />
          </button>
        </header>

        <div className="profile-panel__content">
          <div className="profile-panel__avatar-section">
            <div className="profile-panel__avatar-wrapper" onClick={handlePictureClick}>
              <Avatar
                src={user?.profilePicture}
                name={user?.name}
                size="xl"
              />
              <span className="profile-panel__avatar-overlay">
                <Camera size={24} />
              </span>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="chatapp-sr-only"
              onChange={handleFileChange}
            />
          </div>

          {isEditing ? (
            <div className="profile-panel__edit-form">
              <div className="profile-panel__field">
                <label className="profile-panel__label">
                  <User size={16} />
                  Name
                </label>
                <input
                  className="profile-panel__input"
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Your name"
                />
              </div>
              <div className="profile-panel__field">
                <label className="profile-panel__label">
                  <FileText size={16} />
                  Bio
                </label>
                <textarea
                  className="profile-panel__textarea"
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  placeholder="Tell something about yourself"
                  rows={3}
                />
              </div>
              <div className="profile-panel__edit-actions">
                <button
                  className="profile-panel__btn profile-panel__btn--secondary"
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </button>
                <button
                  className="profile-panel__btn profile-panel__btn--primary"
                  onClick={handleSaveProfile}
                >
                  <Check size={16} />
                  Save
                </button>
              </div>
            </div>
          ) : (
            <div className="profile-panel__info">
              <div className="profile-panel__info-item">
                <User size={16} />
                <div>
                  <span className="profile-panel__info-label">Name</span>
                  <p className="profile-panel__info-value">{user?.name || '—'}</p>
                </div>
              </div>
              <div className="profile-panel__info-item">
                <span className="profile-panel__info-username">@{user?.username || 'username'}</span>
              </div>
              <div className="profile-panel__info-item">
                <Mail size={16} />
                <div>
                  <span className="profile-panel__info-label">Email</span>
                  <p className="profile-panel__info-value">{user?.email || '—'}</p>
                </div>
              </div>
              <div className="profile-panel__info-item">
                <FileText size={16} />
                <div>
                  <span className="profile-panel__info-label">Bio</span>
                  <p className="profile-panel__info-value">{user?.bio || 'No bio yet'}</p>
                </div>
              </div>
              <button
                className="profile-panel__btn profile-panel__btn--secondary profile-panel__edit-btn"
                onClick={() => setIsEditing(true)}
              >
                Edit Profile
              </button>
            </div>
          )}

          <div className="profile-panel__section">
            <h3 className="profile-panel__section-title">
              <Lock size={16} />
              Password
            </h3>
            {showPasswordForm ? (
              <form className="profile-panel__password-form" onSubmit={handlePasswordChange}>
                <input
                  className="profile-panel__input"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Current password"
                />
                <input
                  className="profile-panel__input"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password"
                />
                <input
                  className="profile-panel__input"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                />
                <div className="profile-panel__edit-actions">
                  <button
                    type="button"
                    className="profile-panel__btn profile-panel__btn--secondary"
                    onClick={() => setShowPasswordForm(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="profile-panel__btn profile-panel__btn--primary"
                  >
                    Update Password
                  </button>
                </div>
              </form>
            ) : (
              <button
                className="profile-panel__btn profile-panel__btn--secondary"
                onClick={() => setShowPasswordForm(true)}
              >
                Change Password
              </button>
            )}
          </div>

          <div className="profile-panel__section profile-panel__section--danger">
            <h3 className="profile-panel__section-title">
              <Trash2 size={16} />
              Danger Zone
            </h3>
            {showDeleteConfirm ? (
              <div className="profile-panel__delete-confirm">
                <p className="profile-panel__delete-text">
                  Are you sure? This action cannot be undone.
                </p>
                <div className="profile-panel__edit-actions">
                  <button
                    className="profile-panel__btn profile-panel__btn--secondary"
                    onClick={() => setShowDeleteConfirm(false)}
                  >
                    Cancel
                  </button>
                  <button
                    className="profile-panel__btn profile-panel__btn--danger"
                    onClick={handleDelete}
                  >
                    Delete Account
                  </button>
                </div>
              </div>
            ) : (
              <button
                className="profile-panel__btn profile-panel__btn--danger"
                onClick={() => setShowDeleteConfirm(true)}
              >
                Delete Account
              </button>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}

export default ProfilePanel;
