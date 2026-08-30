import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Panel } from '../components/ui/Panel';
import { Badge } from '../components/ui/Badge';
import { getUserProfile } from '../api/userApi';
import { extractErrorMessage } from '../utils/http';
import { useSocket } from '../context/SocketContext';
import { useSession } from '../context/SessionContext';
import { startConversation } from '../utils/conversation';
import './PublicProfilePage.css';

const avatarText = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

function PublicProfilePage() {
  const { username } = useParams();
  const navigate = useNavigate();
  const { user } = useSession();
  const { socket, emitWithAck } = useSocket();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [chatBusy, setChatBusy] = useState(false);

  useEffect(() => {
    if (!username) {
      return undefined;
    }

    let active = true;

    const loadProfile = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await getUserProfile(username);
        if (active) {
          setProfile(response?.data?.user ?? null);
        }
      } catch (profileError) {
        if (active) {
          setError(extractErrorMessage(profileError));
          setProfile(null);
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

  const handleStartChat = async () => {
    if (!profile || profile.username === user?.username) {
      return;
    }

    setChatBusy(true);

    try {
      const response = await startConversation({
        receiverId: profile.id || profile._id,
        socket,
        emitWithAck,
      });

      const chatId = response?.data?._id || response?.data?.chatId || response?.data?.id;
      navigate('/app', {
        state: chatId ? { chatId } : undefined,
      });
    } catch (conversationError) {
      setError(extractErrorMessage(conversationError));
    } finally {
      setChatBusy(false);
    }
  };

  return (
    <div className="public-profile">
      <Panel
        title="Public profile"
        subtitle={username ? `@${username}` : 'User profile'}
        action={
          <button
            type="button"
            onClick={() => navigate('/app/search')}
            className="rounded-lg border border-[var(--chatapp-border)] bg-[var(--chatapp-surface)] px-4 py-2 text-sm font-medium text-[var(--chatapp-text)] transition hover:bg-[var(--chatapp-hover)]"
          >
            Back to search
          </button>
        }
      >
        {loading ? (
          <div className="public-profile__empty">Loading profile...</div>
        ) : error ? (
          <div className="rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        ) : profile ? (
          <div className="public-profile__card">
            <div className="public-profile__header">
              <div className="public-profile__avatar">
                {profile.profilePicture?.url ? (
                  <img
                    src={profile.profilePicture.url}
                    alt={profile.name || profile.username || 'Profile'}
                  />
                ) : (
                  avatarText(profile.name || profile.username || '')
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="public-profile__name">
                    {profile.name || 'Unnamed user'}
                  </h3>
                  <Badge tone="neutral">Profile</Badge>
                </div>
                <p className="public-profile__username">@{profile.username}</p>
                <p className="public-profile__bio">
                  {profile.bio || 'No bio provided.'}
                </p>

                <div className="public-profile__actions">
                  <button
                    type="button"
                    onClick={handleStartChat}
                    disabled={chatBusy || profile.username === user?.username}
                    className="rounded-lg border border-[var(--chatapp-primary)] bg-[var(--chatapp-primary)] px-5 py-2 text-sm font-medium text-white transition hover:bg-[var(--chatapp-primary-dark)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {profile.username === user?.username
                      ? 'This is you'
                      : chatBusy
                      ? 'Opening...'
                      : 'Start chat'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </Panel>
    </div>
  );
}

export default PublicProfilePage;
