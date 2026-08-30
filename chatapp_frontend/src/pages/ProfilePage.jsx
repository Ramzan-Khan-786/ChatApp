import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Field } from '../components/ui/Field';
import { Panel } from '../components/ui/Panel';
import {
  changePassword,
  checkUsernameAvailability,
  deleteAccount,
  getUserProfile,
  updateProfile,
  updateProfilePicture,
} from '../api/userApi';
import { extractErrorMessage } from '../utils/http';
import { useSession } from '../context/SessionContext';
import './ProfilePage.css';

const avatarText = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

function ProfilePage() {
  const navigate = useNavigate();
  const { user, setUser, logout, refreshMe } = useSession();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [notice, setNotice] = useState(null);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: '', bio: '' });
  const [usernameProbe, setUsernameProbe] = useState('');
  const [usernameState, setUsernameState] = useState(null);
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [pictureFile, setPictureFile] = useState(null);
  const [pictureSaving, setPictureSaving] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteSaving, setDeleteSaving] = useState(false);

  const username = user?.username;

  useEffect(() => {
    if (!username) {
      return undefined;
    }

    let active = true;

    const loadProfile = async () => {
      setLoading(true);
      setPageError('');

      try {
        const response = await getUserProfile(username);
        const nextProfile = response?.data?.user ?? null;

        if (!active || !nextProfile) {
          return;
        }

        setProfile(nextProfile);
        setProfileForm({
          name: nextProfile.name || '',
          bio: nextProfile.bio || '',
        });
      } catch (error) {
        if (active) {
          setPageError(extractErrorMessage(error));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadProfile();

    return () => {
      active = false;
    };
  }, [username]);

  const mergedProfile = useMemo(
    () => ({ ...profile, ...user }),
    [profile, user]
  );

  const handleProfileChange = (event) => {
    const { name, value } = event.target;
    setProfileForm((current) => ({ ...current, [name]: value }));
  };

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    setProfileSaving(true);
    setNotice(null);

    try {
      const response = await updateProfile({
        name: profileForm.name.trim(),
        bio: profileForm.bio.trim(),
      });

      const updatedUser = response?.data?.user ?? null;

      if (updatedUser) {
        const mergedUser = {
          ...(user || {}),
          ...updatedUser,
          profilePicture: (profile?.profilePicture || user?.profilePicture) ?? null,
        };

        setProfile((current) => ({
          ...current,
          ...updatedUser,
          profilePicture: current?.profilePicture,
        }));
        setUser(mergedUser);
      }

      setNotice({ tone: 'success', text: 'Profile updated successfully.' });
      await refreshMe().catch(() => {});
    } catch (error) {
      setNotice({ tone: 'danger', text: extractErrorMessage(error) });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleCheckUsername = async () => {
    const trimmed = usernameProbe.trim().toLowerCase();
    if (!trimmed) {
      setUsernameState({ tone: 'danger', text: 'Enter a username first.' });
      return;
    }

    try {
      await checkUsernameAvailability(trimmed);
      setUsernameState({ tone: 'success', text: 'Username is available.' });
    } catch (error) {
      setUsernameState({ tone: 'danger', text: extractErrorMessage(error) });
    }
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;
    setPasswordForm((current) => ({ ...current, [name]: value }));
  };

  const handleChangePassword = async (event) => {
    event.preventDefault();

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setNotice({ tone: 'danger', text: 'New passwords do not match.' });
      return;
    }

    setPasswordSaving(true);
    setNotice(null);

    try {
      await changePassword({
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword,
      });

      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
      setNotice({ tone: 'success', text: 'Password updated successfully.' });
    } catch (error) {
      setNotice({ tone: 'danger', text: extractErrorMessage(error) });
    } finally {
      setPasswordSaving(false);
    }
  };

  const handlePictureSave = async (event) => {
    event.preventDefault();

    if (!pictureFile) {
      setNotice({ tone: 'danger', text: 'Choose an image first.' });
      return;
    }

    const formData = new FormData();
    formData.append('profilePicture', pictureFile);

    setPictureSaving(true);
    setNotice(null);

    try {
      const response = await updateProfilePicture(formData);
      const updatedUser = response?.data?.user ?? null;

      if (updatedUser) {
        const mergedUser = {
          ...(user || {}),
          ...updatedUser,
          profilePicture: updatedUser.profilePicture || profile?.profilePicture || user?.profilePicture || null,
        };

        setProfile((current) => ({ ...current, ...updatedUser }));
        setUser(mergedUser);
      }

      setPictureFile(null);
      setNotice({ tone: 'success', text: 'Profile picture updated successfully.' });
    } catch (error) {
      setNotice({ tone: 'danger', text: extractErrorMessage(error) });
    } finally {
      setPictureSaving(false);
    }
  };

  const handleDeleteAccount = async (event) => {
    event.preventDefault();

    const confirmed = window.confirm('This will permanently delete your account. Continue?');
    if (!confirmed) {
      return;
    }

    setDeleteSaving(true);
    setNotice(null);

    try {
      await deleteAccount({ password: deletePassword });
      setDeletePassword('');
      await logout();
      navigate('/auth', { replace: true });
    } catch (error) {
      setNotice({ tone: 'danger', text: extractErrorMessage(error) });
    } finally {
      setDeleteSaving(false);
    }
  };

  return (
    <div className="profile-page">
      {pageError ? (
        <div className="rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {pageError}
        </div>
      ) : null}

      {notice ? (
        <div
          className={`rounded-lg border px-4 py-3 text-sm ${
            notice.tone === 'success'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
              : 'border-rose-300 bg-rose-50 text-rose-700'
          }`}
        >
          {notice.text}
        </div>
      ) : null}

      <Panel
        title="Current profile"
        subtitle="Pulled from your authenticated account."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/app')}
              className="rounded-lg border border-[var(--chatapp-border)] bg-[var(--chatapp-surface)] px-4 py-2 text-sm font-medium text-[var(--chatapp-text)] transition hover:bg-[var(--chatapp-hover)]"
            >
              Chats
            </button>
            <button
              type="button"
              onClick={() => navigate(`/app/users/${username}`)}
              className="rounded-lg border border-[var(--chatapp-border)] bg-[var(--chatapp-surface)] px-4 py-2 text-sm font-medium text-[var(--chatapp-text)] transition hover:bg-[var(--chatapp-hover)]"
            >
              Public view
            </button>
          </div>
        }
      >
        {loading ? (
          <div className="text-sm text-[var(--chatapp-subtext)]">Loading profile...</div>
        ) : (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="profile-page__avatar">
              {mergedProfile?.profilePicture?.url ? (
                <img
                  src={mergedProfile.profilePicture.url}
                  alt={mergedProfile.name || mergedProfile.username || 'Profile'}
                />
              ) : (
                avatarText(mergedProfile?.name || mergedProfile?.username || '')
              )}
            </div>

            <div className="profile-page__info min-w-0 flex-1">
              <h3 className="profile-page__name">
                {mergedProfile?.name || 'Unnamed user'}
              </h3>
              <p className="profile-page__username">
                @{mergedProfile?.username || 'unknown'}
              </p>
              <p className="profile-page__email">
                {mergedProfile?.email || 'No email loaded'}
              </p>
              <p className="profile-page__bio">
                {mergedProfile?.bio || 'No bio provided.'}
              </p>
            </div>
          </div>
        )}
      </Panel>

      <div className="profile-page__grid">
        <Panel title="Edit profile" subtitle="Update name and bio.">
          <form className="space-y-4" onSubmit={handleSaveProfile}>
            <Field
              label="Name"
              name="name"
              value={profileForm.name}
              onChange={handleProfileChange}
              placeholder="Full name"
              required
            />
            <Field
              label="Bio"
              name="bio"
              value={profileForm.bio}
              onChange={handleProfileChange}
              placeholder="Short bio"
              multiline
              rows={4}
            />
            <button
              type="submit"
              disabled={profileSaving}
              className="rounded-lg border border-[var(--chatapp-primary)] bg-[var(--chatapp-primary)] px-5 py-2 text-sm font-medium text-white transition hover:bg-[var(--chatapp-primary-dark)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {profileSaving ? 'Saving...' : 'Save profile'}
            </button>
          </form>
        </Panel>

        <Panel title="Check username" subtitle="Choose a username your friends will recognize.">
          <div className="space-y-4">
            <Field
              label="Username"
              name="probe"
              value={usernameProbe}
              onChange={(event) => setUsernameProbe(event.target.value.toLowerCase())}
              placeholder="desired_username"
              rightSlot={
                <button
                  type="button"
                  onClick={handleCheckUsername}
                  className="rounded-lg border border-[var(--chatapp-border)] bg-[var(--chatapp-surface)] px-3 py-2 text-sm font-medium text-[var(--chatapp-text)] transition hover:bg-[var(--chatapp-hover)]"
                >
                  Check
                </button>
              }
            />

            {usernameState ? (
              <div
                className={`rounded-lg border px-3 py-2 text-xs ${
                  usernameState.tone === 'success'
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                    : 'border-rose-300 bg-rose-50 text-rose-700'
                }`}
              >
                {usernameState.text}
              </div>
            ) : (
              <p className="text-sm text-[var(--chatapp-subtext)]">
                The register flow already uses this endpoint too.
              </p>
            )}
          </div>
        </Panel>
      </div>

      <div className="profile-page__grid">
        <Panel title="Change password" subtitle="Old password plus a new one.">
          <form className="space-y-4" onSubmit={handleChangePassword}>
            <Field
              label="Old password"
              name="oldPassword"
              type="password"
              value={passwordForm.oldPassword}
              onChange={handlePasswordChange}
              required
            />
            <Field
              label="New password"
              name="newPassword"
              type="password"
              value={passwordForm.newPassword}
              onChange={handlePasswordChange}
              required
            />
            <Field
              label="Confirm new password"
              name="confirmPassword"
              type="password"
              value={passwordForm.confirmPassword}
              onChange={handlePasswordChange}
              required
            />
            <button
              type="submit"
              disabled={passwordSaving}
              className="rounded-lg border border-[var(--chatapp-primary)] bg-[var(--chatapp-primary)] px-5 py-2 text-sm font-medium text-white transition hover:bg-[var(--chatapp-primary-dark)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {passwordSaving ? 'Updating...' : 'Change password'}
            </button>
          </form>
        </Panel>

        <Panel title="Profile picture" subtitle="Upload a JPEG, PNG, or WEBP image.">
          <form className="space-y-4" onSubmit={handlePictureSave}>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-[var(--chatapp-text)]">
                Choose file
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => setPictureFile(event.target.files?.[0] || null)}
                className="block w-full rounded-lg border border-[var(--chatapp-border)] bg-[var(--chatapp-surface)] px-3 py-2 text-sm"
              />
              {pictureFile ? (
                <p className="text-xs text-[var(--chatapp-subtext)]">{pictureFile.name}</p>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={pictureSaving}
              className="rounded-lg border border-[var(--chatapp-primary)] bg-[var(--chatapp-primary)] px-5 py-2 text-sm font-medium text-white transition hover:bg-[var(--chatapp-primary-dark)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pictureSaving ? 'Uploading...' : 'Upload picture'}
            </button>
          </form>
        </Panel>
      </div>

      <Panel title="Danger zone" subtitle="Delete the account permanently.">
        <form className="space-y-4" onSubmit={handleDeleteAccount}>
          <Field
            label="Password"
            name="deletePassword"
            type="password"
            value={deletePassword}
            onChange={(event) => setDeletePassword(event.target.value)}
            placeholder="Confirm with your password"
            required
          />
          <button
            type="submit"
            disabled={deleteSaving}
            className="profile-page__dangerBtn"
          >
            {deleteSaving ? 'Deleting...' : 'Delete account'}
          </button>
        </form>
      </Panel>
    </div>
  );
}

export default ProfilePage;
