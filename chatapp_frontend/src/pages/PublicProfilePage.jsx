import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Panel } from '../components/ui/Panel';
import { Badge } from '../components/ui/Badge';
import { getUserProfile } from '../api/userApi';
import { extractErrorMessage } from '../utils/http';
import { useSocket } from '../context/SocketContext';
import { useSession } from '../context/SessionContext';
import { startConversation } from '../utils/conversation';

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
    <div className="space-y-4">
      <Panel
        title="Public profile"
        subtitle={username ? `@${username}` : 'User profile'}
        action={
          <button
            type="button"
            onClick={() => navigate('/app/search')}
            className="rounded border border-[#bfb6a7] bg-white px-3 py-2 text-sm text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
          >
            Back to search
          </button>
        }
      >
        {loading ? (
          <div className="text-sm text-slate-500">Loading profile...</div>
        ) : error ? (
          <div className="rounded border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </div>
        ) : profile ? (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded border border-[#c9c1b4] bg-slate-100 text-lg font-semibold text-slate-700">
              {profile.profilePicture?.url ? (
                <img
                  src={profile.profilePicture.url}
                  alt={profile.name || profile.username || 'Profile'}
                  className="h-full w-full object-cover"
                />
              ) : (
                avatarText(profile.name || profile.username || '')
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-semibold text-slate-800">
                  {profile.name || 'Unnamed user'}
                </h3>
                <Badge tone="neutral">Profile</Badge>
              </div>
              <p className="text-sm text-slate-500">@{profile.username}</p>
              <p className="mt-1 text-sm text-slate-600">
                {profile.bio || 'No bio provided.'}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleStartChat}
                  disabled={chatBusy || profile.username === user?.username}
                  className="rounded border border-slate-500 bg-slate-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-600 disabled:cursor-not-allowed disabled:border-[#c9c1b4] disabled:bg-[#d7d0c6] disabled:text-slate-500"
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
        ) : null}
      </Panel>
    </div>
  );
}

export default PublicProfilePage;
