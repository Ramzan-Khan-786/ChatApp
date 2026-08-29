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

const buttonClassName =
  'rounded border border-slate-500 bg-slate-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-600 disabled:cursor-not-allowed disabled:border-[#c9c1b4] disabled:bg-[#d7d0c6] disabled:text-slate-500';

const secondaryButtonClassName =
  'rounded border border-[#bfb6a7] bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-400';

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
  const [profileForm, setProfileForm] = useState({
    name: '',
    bio: '',
  });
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
    () => ({
      ...profile,
      ...user,
    }),
    [profile, user]
  );

  const handleProfileChange = (event) => {
    const { name, value } = event.target;
    setProfileForm((current) => ({
      ...current,
      [name]: value,
    }));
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

      setNotice({
        tone: 'success',
        text: 'Profile updated successfully.',
      });
      await refreshMe().catch(() => {});
    } catch (error) {
      setNotice({
        tone: 'danger',
        text: extractErrorMessage(error),
      });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleCheckUsername = async () => {
    const trimmed = usernameProbe.trim().toLowerCase();
    if (!trimmed) {
      setUsernameState({
        tone: 'danger',
        text: 'Enter a username first.',
      });
      return;
    }

    try {
      await checkUsernameAvailability(trimmed);
      setUsernameState({
        tone: 'success',
        text: 'Username is available.',
      });
    } catch (error) {
      setUsernameState({
        tone: 'danger',
        text: extractErrorMessage(error),
      });
    }
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;
    setPasswordForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleChangePassword = async (event) => {
    event.preventDefault();

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setNotice({
        tone: 'danger',
        text: 'New passwords do not match.',
      });
      return;
    }

    setPasswordSaving(true);
    setNotice(null);

    try {
      await changePassword({
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword,
      });

      setPasswordForm({
        oldPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      setNotice({
        tone: 'success',
        text: 'Password updated successfully.',
      });
    } catch (error) {
      setNotice({
        tone: 'danger',
        text: extractErrorMessage(error),
      });
    } finally {
      setPasswordSaving(false);
    }
  };

  const handlePictureSave = async (event) => {
    event.preventDefault();

    if (!pictureFile) {
      setNotice({
        tone: 'danger',
        text: 'Choose an image first.',
      });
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

        setProfile((current) => ({
          ...current,
          ...updatedUser,
        }));
        setUser(mergedUser);
      }

      setPictureFile(null);
      setNotice({
        tone: 'success',
        text: 'Profile picture updated successfully.',
      });
    } catch (error) {
      setNotice({
        tone: 'danger',
        text: extractErrorMessage(error),
      });
    } finally {
      setPictureSaving(false);
    }
  };

  const handleDeleteAccount = async (event) => {
    event.preventDefault();

    const confirmed = window.confirm(
      'This will permanently delete your account. Continue?'
    );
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
      setNotice({
        tone: 'danger',
        text: extractErrorMessage(error),
      });
    } finally {
      setDeleteSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {pageError ? (
        <div className="rounded border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {pageError}
        </div>
      ) : null}

      {notice ? (
        <div
          className={`rounded border px-3 py-2 text-sm ${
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
              className={secondaryButtonClassName}
            >
              Chats
            </button>
            <button
              type="button"
              onClick={() => navigate(`/app/users/${username}`)}
              className={secondaryButtonClassName}
            >
              Public view
            </button>
          </div>
        }
      >
        {loading ? (
          <div className="text-sm text-slate-500">Loading profile...</div>
        ) : (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded border border-[#c9c1b4] bg-slate-100 text-lg font-semibold text-slate-700">
              {mergedProfile?.profilePicture?.url ? (
                <img
                  src={mergedProfile.profilePicture.url}
                  alt={mergedProfile.name || mergedProfile.username || 'Profile'}
                  className="h-full w-full object-cover"
                />
              ) : (
                avatarText(mergedProfile?.name || mergedProfile?.username || '')
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-semibold text-slate-800">
                {mergedProfile?.name || 'Unnamed user'}
              </h3>
              <p className="text-sm text-slate-500">
                @{mergedProfile?.username || 'unknown'}
              </p>
              <p className="mt-1 text-sm text-slate-600">
                {mergedProfile?.email || 'No email loaded'}
              </p>
              <p className="mt-3 text-sm text-slate-600">
                {mergedProfile?.bio || 'No bio provided.'}
              </p>
            </div>
          </div>
        )}
      </Panel>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Edit profile" subtitle="Update name and bio only.">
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

            <button type="submit" disabled={profileSaving} className={buttonClassName}>
              {profileSaving ? 'Saving...' : 'Save profile'}
            </button>
          </form>
        </Panel>

        <Panel title="Check username" subtitle="Choose a username your friends will instantly recognize.">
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
                  className={secondaryButtonClassName}
                >
                  Check
                </button>
              }
            />

            {usernameState ? (
              <div
                className={`rounded border px-3 py-2 text-xs ${
                  usernameState.tone === 'success'
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                    : 'border-rose-300 bg-rose-50 text-rose-700'
                }`}
              >
                {usernameState.text}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                The register flow already uses this endpoint too.
              </p>
            )}
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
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

            <button type="submit" disabled={passwordSaving} className={buttonClassName}>
              {passwordSaving ? 'Updating...' : 'Change password'}
            </button>
          </form>
        </Panel>

        <Panel title="Profile picture" subtitle="Upload a JPEG, PNG, or WEBP image.">
          <form className="space-y-4" onSubmit={handlePictureSave}>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">
                Choose file
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => setPictureFile(event.target.files?.[0] || null)}
                className="block w-full rounded border border-[#bfb6a7] bg-white px-3 py-2 text-sm"
              />
              {pictureFile ? (
                <p className="text-xs text-slate-500">{pictureFile.name}</p>
              ) : null}
            </div>

            <button type="submit" disabled={pictureSaving} className={buttonClassName}>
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
            className="rounded border border-rose-300 bg-rose-50 px-4 py-2 text-sm font-medium text-rose-700 transition hover:border-rose-400 hover:bg-rose-100 disabled:cursor-not-allowed"
          >
            {deleteSaving ? 'Deleting...' : 'Delete account'}
          </button>
        </form>
      </Panel>
    </div>
  );
}

export default ProfilePage;
