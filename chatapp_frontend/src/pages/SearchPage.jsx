/* eslint-disable react-hooks/set-state-in-effect */
import { useDeferredValue, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Panel } from '../components/ui/Panel';
import { Field } from '../components/ui/Field';
import { Badge } from '../components/ui/Badge';
import { searchUsers } from '../api/userApi';
import { extractErrorMessage } from '../utils/http';
import { useSocket } from '../context/SocketContext';
import { startConversation, startGroupConversation } from '../utils/conversation';
import './SearchPage.css';

function SearchPage() {
  const navigate = useNavigate();
  const { socket, emitWithAck } = useSocket();
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [busyUserId, setBusyUserId] = useState('');
  const [selectedGroupMembers, setSelectedGroupMembers] = useState([]);

  useEffect(() => {
    const trimmedQuery = deferredQuery.trim();

    if (trimmedQuery.length < 2) {
      setResults([]);
      setError('');
      setLoading(false);
      return undefined;
    }

    let active = true;

    const runSearch = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await searchUsers(trimmedQuery);
        if (!active) {
          return;
        }
        setResults(response?.data?.users ?? []);
      } catch (searchError) {
        if (!active) {
          return;
        }
        const message = extractErrorMessage(searchError);
        if (message.toLowerCase().includes('no users found')) {
          setResults([]);
          setError('');
        } else {
          setError(message);
          setResults([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void runSearch();

    return () => {
      active = false;
    };
  }, [deferredQuery]);

  const handleStartChat = async (user) => {
    const receiverId = user?.id || user?._id;
    if (!receiverId) {
      return;
    }

    setBusyUserId(receiverId);

    try {
      const response = await startConversation({
        receiverId,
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
      setBusyUserId('');
    }
  };

  const toggleGroupMember = (user) => {
    const userId = user?.id || user?._id;
    if (!userId) {
      return;
    }

    setSelectedGroupMembers((current) => {
      if (current.includes(userId)) {
        return current.filter((memberId) => memberId !== userId);
      }
      return [...current, userId];
    });
  };

  const handleCreateGroup = async () => {
    if (selectedGroupMembers.length === 0) {
      setError('Select at least one member to create a group.');
      return;
    }

    const groupName = window.prompt('Name your group', 'New group');
    if (!groupName || !groupName.trim()) {
      return;
    }

    try {
      const response = await startGroupConversation({
        name: groupName,
        memberIds: selectedGroupMembers,
        socket,
        emitWithAck,
      });

      const chatId = response?.data?._id || response?.data?.chatId || response?.data?.id;
      setSelectedGroupMembers([]);
      navigate('/app', {
        state: chatId ? { chatId } : undefined,
      });
    } catch (groupError) {
      setError(extractErrorMessage(groupError));
    }
  };

  return (
    <div className="search-page">
      <Panel
        title="Search users"
        subtitle="Find accounts by name or username."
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
              disabled={selectedGroupMembers.length === 0}
              onClick={() => void handleCreateGroup()}
              className="rounded-lg border border-[var(--chatapp-primary)] bg-[var(--chatapp-primary)] px-4 py-2 text-sm font-medium text-white transition hover:bg-[var(--chatapp-primary-dark)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Create group
            </button>
            <Badge tone="info">People</Badge>
          </div>
        }
      >
        <Field
          label="Search query"
          name="query"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Type at least 2 characters..."
        />
      </Panel>

      {error ? (
        <div className="rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      {selectedGroupMembers.length > 0 ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {selectedGroupMembers.length} member{selectedGroupMembers.length === 1 ? '' : 's'} selected for a new group.
        </div>
      ) : null}

      <Panel title="Results" subtitle="Open a profile or start a conversation.">
        {loading ? (
          <div className="search-page__empty">Searching...</div>
        ) : null}

        {!loading && deferredQuery.trim().length >= 2 && results.length === 0 && !error ? (
          <div className="search-page__empty">No users matched your query.</div>
        ) : null}

        {!loading && deferredQuery.trim().length < 2 ? (
          <div className="search-page__empty">Search by a name or username to begin.</div>
        ) : null}

        <div className="search-page__results mt-4">
          {results.map((user) => {
            const userId = user?.id || user?._id;

            return (
              <article key={userId} className="search-page__card">
                <div className="search-page__cardHeader">
                  <div className="min-w-0">
                    <h3 className="search-page__cardName">{user.name}</h3>
                    <p className="search-page__cardUsername">@{user.username}</p>
                  </div>
                  <Badge tone="neutral">User</Badge>
                </div>

                <p className="search-page__cardBio">
                  {user.bio || 'No bio provided.'}
                </p>

                <div className="search-page__cardActions">
                  <button
                    type="button"
                    onClick={() => navigate(`/app/users/${user.username}`)}
                    className="rounded-lg border border-[var(--chatapp-border)] bg-[var(--chatapp-surface)] px-3 py-2 text-sm font-medium text-[var(--chatapp-text)] transition hover:bg-[var(--chatapp-hover)]"
                  >
                    View profile
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleStartChat(user)}
                    disabled={busyUserId === userId}
                    className="rounded-lg border border-[var(--chatapp-primary)] bg-[var(--chatapp-primary)] px-3 py-2 text-sm font-medium text-white transition hover:bg-[var(--chatapp-primary-dark)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {busyUserId === userId ? 'Opening...' : 'Start chat'}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleGroupMember(user)}
                    className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                      selectedGroupMembers.includes(userId)
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                        : 'border-[var(--chatapp-border)] bg-[var(--chatapp-surface)] text-[var(--chatapp-text)] hover:bg-[var(--chatapp-hover)]'
                    }`}
                  >
                    {selectedGroupMembers.includes(userId) ? 'Remove' : 'Add to group'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}

export default SearchPage;
