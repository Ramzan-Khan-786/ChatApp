/* eslint-disable react-hooks/set-state-in-effect */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { deleteChat, getChats } from '../api/chatApi';
import {
  deleteMessage as deleteMessageRequest,
  editMessage as editMessageRequest,
  fetchMessages,
  sendMessage as sendMessageRequest,
  reactToMessage as reactToMessageRequest,
  removeMessageReaction as removeMessageReactionRequest,
} from '../api/messageApi';
import { uploadAttachment } from '../api/uploadApi';
import { useSession } from '../context/SessionContext';
import { useSocket } from '../context/SocketContext';
import { SOCKET_EVENTS } from '../constants/socketEvents';
import { extractErrorMessage } from '../utils/http';
import { Badge } from '../components/ui/Badge';

const resolveChatId = (chat) => chat?.chatId || chat?._id || chat?.id || '';
const resolveUserId = (user) => user?.id || user?._id || '';
const resolveMessageId = (message) =>
  message?.messageId || message?._id || message?.id || '';

const resolveMessageChatId = (message) => {
  const chat = message?.chat;

  if (typeof chat === 'string') {
    return chat;
  }

  return chat?._id || chat?.id || message?.chatId || '';
};

const normalizeMessage = (message, fallbackChatId = '') => ({
  ...message,
  _id: resolveMessageId(message),
  chat: resolveMessageChatId(message) || fallbackChatId,
  sender:
    typeof message?.sender === 'object'
      ? message.sender
      : message?.sender || null,
  content: message?.content || '',
  attachments: message?.attachments || [],
  reactions: message?.reactions || [],
  status: message?.status || 'sent',
  createdAt: message?.createdAt || new Date().toISOString(),
});

const sortMessages = (items) =>
  [...items].sort(
    (left, right) =>
      new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime()
  );

const upsertMessage = (items, message) => {
  const messageId = resolveMessageId(message);
  const next = items.filter((item) => resolveMessageId(item) !== messageId);

  return sortMessages([...next, message]);
};

const removeMessage = (items, messageId) =>
  items.filter((message) => resolveMessageId(message) !== messageId);

const avatarLabel = (name = '', fallback = '?') => {
  const label = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  return label || fallback;
};

const chatTitle = (chat, currentUserId) => {
  if (!chat) {
    return 'Select a chat';
  }

  if (chat.isGroup) {
    return chat.groupName || 'Group chat';
  }

  if (chat.user) {
    return chat.user.name || chat.user.username || 'Direct chat';
  }

  const peer = chat.participants?.find(
    (participant) => resolveUserId(participant) !== currentUserId
  );

  return peer?.name || peer?.username || 'Direct chat';
};

const chatSubtitle = (chat) => {
  if (!chat) {
    return 'Pick a conversation to begin.';
  }

  if (chat.isGroup) {
    return chat.groupDescription || 'Group conversation';
  }

  const username =
    chat.user?.username ||
    chat.participants?.find((participant) => participant?.username)?.username;

  return username ? `@${username}` : 'Private conversation';
};

const messageTime = (value) =>
  new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));

function ChatsPage() {
  const { user, logout } = useSession();
  const { socket, status, emitWithAck } = useSocket();
  const navigate = useNavigate();
  const location = useLocation();
  const initialChatIdRef = useRef(
    location.state?.chatId ? String(location.state.chatId) : ''
  );
  const typingTimeoutRef = useRef(null);
  const typingActiveRef = useRef(false);
  const threadRef = useRef(null);

  const [chats, setChats] = useState([]);
  const [chatFilter, setChatFilter] = useState('');
  const [chatsLoading, setChatsLoading] = useState(true);
  const [chatsError, setChatsError] = useState('');
  const [selectedChatId, setSelectedChatId] = useState('');
  const [messages, setMessages] = useState([]);
  const [threadLoading, setThreadLoading] = useState(false);
  const [threadError, setThreadError] = useState('');
  const [composer, setComposer] = useState('');
  const [sending, setSending] = useState(false);
  const [editingMessageId, setEditingMessageId] = useState('');
  const [selectedBusy, setSelectedBusy] = useState(false);
  const [typingLabel, setTypingLabel] = useState('');
  const [messagePagination, setMessagePagination] = useState({ hasMore: false, nextCursor: null });
  const [onlineUserIds, setOnlineUserIds] = useState(() => new Set());
  const [selectedFiles, setSelectedFiles] = useState([]);

  const currentUserId = resolveUserId(user);

  const selectedChat = useMemo(
    () => chats.find((chat) => resolveChatId(chat) === selectedChatId) || null,
    [chats, selectedChatId]
  );

  const filteredChats = useMemo(() => {
    const query = chatFilter.trim().toLowerCase();

    if (!query) {
      return chats;
    }

    return chats.filter((chat) => {
      const title = chatTitle(chat, currentUserId).toLowerCase();
      const subtitle = chatSubtitle(chat).toLowerCase();
      const preview = (chat?.lastMessage?.content || '').toLowerCase();

      return (
        title.includes(query) || subtitle.includes(query) || preview.includes(query)
      );
    });
  }, [chatFilter, chats, currentUserId]);

  const selectedTitle = chatTitle(selectedChat, currentUserId);
  const selectedPeerId = resolveUserId(selectedChat?.user);
  const selectedSubtitle = selectedChat && selectedPeerId && onlineUserIds.has(selectedPeerId)
    ? `${chatSubtitle(selectedChat)} · online`
    : chatSubtitle(selectedChat);

  const loadChats = useCallback(async () => {
    setChatsLoading(true);
    setChatsError('');

    try {
      const response = await getChats();
      setChats(response?.data ?? []);
    } catch (error) {
      setChatsError(extractErrorMessage(error));
      setChats([]);
    } finally {
      setChatsLoading(false);
    }
  }, []);

  const loadMessages = useCallback(async (chatId) => {
    if (!chatId) {
      return;
    }

    setThreadLoading(true);
    setThreadError('');

    try {
      const response = await fetchMessages(chatId);
      const payload = response?.data ?? {};
      const nextMessages = (Array.isArray(payload) ? payload : payload.messages ?? []).map((message) =>
        normalizeMessage(message, chatId)
      );
      setMessagePagination(Array.isArray(payload) ? { hasMore: false, nextCursor: null } : payload.pagination ?? { hasMore: false, nextCursor: null });
      setMessages(sortMessages(nextMessages));
    } catch (error) {
      setThreadError(extractErrorMessage(error));
      setMessages([]);
    } finally {
      setThreadLoading(false);
    }
  }, []);

  const loadOlderMessages = useCallback(async () => {
    if (!selectedChatId || !messagePagination.nextCursor) return;
    try {
      const response = await fetchMessages(selectedChatId, {
        limit: 30,
        cursor: messagePagination.nextCursor,
      });
      const payload = response?.data ?? {};
      const older = (payload.messages ?? []).map((message) => normalizeMessage(message, selectedChatId));
      setMessages((current) => sortMessages([...older, ...current]));
      setMessagePagination(payload.pagination ?? { hasMore: false, nextCursor: null });
    } catch (error) {
      setThreadError(extractErrorMessage(error));
    }
  }, [messagePagination.nextCursor, selectedChatId]);

  const stopTyping = useCallback(async () => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }

    if (!typingActiveRef.current) {
      setTypingLabel('');
      return;
    }

    typingActiveRef.current = false;
    setTypingLabel('');

    if (status !== 'connected' || !selectedChatId) {
      return;
    }

    try {
      await emitWithAck(SOCKET_EVENTS.MESSAGE.TYPING_STOP, {
        chatId: selectedChatId,
      });
    } catch {
      // Typing state is best-effort.
    }
  }, [emitWithAck, selectedChatId, status]);

  useEffect(() => {
    void loadChats();
  }, [loadChats]);

  useEffect(() => {
    if (selectedChatId) {
      void loadMessages(selectedChatId);
    }
  }, [loadMessages, selectedChatId]);

  useEffect(() => {
    if (selectedChatId) {
      return undefined;
    }

    if (initialChatIdRef.current) {
      setSelectedChatId(initialChatIdRef.current);
      initialChatIdRef.current = '';
      return undefined;
    }

    if (chats.length > 0) {
      setSelectedChatId(resolveChatId(chats[0]));
    }

    return undefined;
  }, [chats, selectedChatId]);

  useEffect(() => {
    if (!socket || status !== 'connected' || !selectedChatId) {
      return undefined;
    }

    const joinSelectedChat = async () => {
      try {
        await emitWithAck(SOCKET_EVENTS.CHAT.JOIN, {
          chatId: selectedChatId,
        });
      } catch {
        // Keep REST flow usable when the room join is not available.
      }
    };

    void joinSelectedChat();

    return () => {
      emitWithAck(SOCKET_EVENTS.CHAT.LEAVE, {
        chatId: selectedChatId,
      }).catch(() => {});
    };
  }, [emitWithAck, selectedChatId, socket, status]);

  useEffect(() => {
    return () => {
      void stopTyping();
    };
  }, [selectedChatId, stopTyping]);

  useEffect(() => {
    if (!socket) {
      return undefined;
    }

    const handleMessageCreated = (message) => {
      const incomingChatId = resolveMessageChatId(message);

      if (incomingChatId === selectedChatId) {
        setMessages((current) =>
          upsertMessage(current, normalizeMessage(message, selectedChatId))
        );
      }

      const incomingId = resolveMessageId(message);
      if (incomingChatId === selectedChatId && message?.sender && resolveUserId(message.sender) !== currentUserId) {
        emitWithAck(SOCKET_EVENTS.MESSAGE.DELIVERED, { messageId: incomingId }).catch(() => {});
        emitWithAck(SOCKET_EVENTS.MESSAGE.READ, { messageId: incomingId }).catch(() => {});
      }

      void loadChats();
    };

    const handleChatChanged = () => {
      void loadChats();
    };

    const handleMessageUpdated = (message) => {
      const incomingChatId = resolveMessageChatId(message);

      if (incomingChatId !== selectedChatId) {
        return;
      }

      setMessages((current) =>
        upsertMessage(current, normalizeMessage(message, selectedChatId))
      );
      void loadChats();
    };

    const handleMessageDeleted = (payload) => {
      const messageId = payload?.messageId || payload?.data?.messageId;

      if (!messageId) {
        return;
      }

      setMessages((current) => removeMessage(current, messageId));
      void loadChats();
    };

    const handleTypingStart = (payload) => {
      if (payload?.chatId !== selectedChatId) {
        return;
      }

      if (payload?.userId && payload.userId === currentUserId) {
        return;
      }

      setTypingLabel(`${payload?.username || 'Someone'} is typing...`);
    };

    const handleTypingStop = (payload) => {
      if (payload?.chatId !== selectedChatId) {
        return;
      }

      setTypingLabel('');
    };

    const handleDelivered = (payload) => {
      setMessages((current) => current.map((message) =>
        resolveMessageId(message) === String(payload?.messageId) ? { ...message, status: 'delivered' } : message
      ));
    };

    const handleRead = (payload) => {
      setMessages((current) => current.map((message) =>
        resolveMessageId(message) === String(payload?.messageId) ? { ...message, status: 'read' } : message
      ));
    };

    const handleReaction = (message) => {
      const incomingChatId = resolveMessageChatId(message);
      if (incomingChatId !== selectedChatId) return;
      setMessages((current) => upsertMessage(current, normalizeMessage(message, selectedChatId)));
    };

    const handlePresenceOnline = (payload) => {
      if (payload?.userId) setOnlineUserIds((current) => new Set([...current, String(payload.userId)]));
    };
    const handlePresenceOffline = (payload) => {
      if (!payload?.userId) return;
      setOnlineUserIds((current) => {
        const next = new Set(current);
        next.delete(String(payload.userId));
        return next;
      });
    };

    socket.on(SOCKET_EVENTS.MESSAGE.CREATED, handleMessageCreated);
    socket.on(SOCKET_EVENTS.CHAT.CREATED, handleChatChanged);
    socket.on(SOCKET_EVENTS.CHAT.DELETED, handleChatChanged);
    socket.on(SOCKET_EVENTS.MESSAGE.UPDATED, handleMessageUpdated);
    socket.on(SOCKET_EVENTS.MESSAGE.DELETED, handleMessageDeleted);
    socket.on(SOCKET_EVENTS.MESSAGE.TYPING_START, handleTypingStart);
    socket.on(SOCKET_EVENTS.MESSAGE.TYPING_STOP, handleTypingStop);
    socket.on(SOCKET_EVENTS.MESSAGE.DELIVERED_RECEIPT, handleDelivered);
    socket.on(SOCKET_EVENTS.MESSAGE.READ_RECEIPT, handleRead);
    socket.on(SOCKET_EVENTS.MESSAGE.REACTION_ADDED, handleReaction);
    socket.on(SOCKET_EVENTS.MESSAGE.REACTION_REMOVED, handleReaction);
    socket.on(SOCKET_EVENTS.PRESENCE.ONLINE, handlePresenceOnline);
    socket.on(SOCKET_EVENTS.PRESENCE.OFFLINE, handlePresenceOffline);

    return () => {
      socket.off(SOCKET_EVENTS.MESSAGE.CREATED, handleMessageCreated);
      socket.off(SOCKET_EVENTS.CHAT.CREATED, handleChatChanged);
      socket.off(SOCKET_EVENTS.CHAT.DELETED, handleChatChanged);
      socket.off(SOCKET_EVENTS.MESSAGE.UPDATED, handleMessageUpdated);
      socket.off(SOCKET_EVENTS.MESSAGE.DELETED, handleMessageDeleted);
      socket.off(SOCKET_EVENTS.MESSAGE.TYPING_START, handleTypingStart);
    socket.off(SOCKET_EVENTS.MESSAGE.TYPING_STOP, handleTypingStop);
      socket.off(SOCKET_EVENTS.MESSAGE.DELIVERED_RECEIPT, handleDelivered);
      socket.off(SOCKET_EVENTS.MESSAGE.READ_RECEIPT, handleRead);
      socket.off(SOCKET_EVENTS.MESSAGE.REACTION_ADDED, handleReaction);
      socket.off(SOCKET_EVENTS.MESSAGE.REACTION_REMOVED, handleReaction);
      socket.off(SOCKET_EVENTS.PRESENCE.ONLINE, handlePresenceOnline);
      socket.off(SOCKET_EVENTS.PRESENCE.OFFLINE, handlePresenceOffline);
    };
  }, [currentUserId, emitWithAck, loadChats, selectedChatId, socket]);

  useEffect(() => {
    if (threadRef.current) {
      threadRef.current.scrollTop = threadRef.current.scrollHeight;
    }
  }, [messages, selectedChatId]);

  useEffect(() => {
    if (status !== 'connected' || !selectedChatId) {
      return undefined;
    }

    const trimmedComposer = composer.trim();

    if (!trimmedComposer) {
      void stopTyping();
      return undefined;
    }

    if (!typingActiveRef.current) {
      typingActiveRef.current = true;
      emitWithAck(SOCKET_EVENTS.MESSAGE.TYPING_START, {
        chatId: selectedChatId,
      }).catch(() => {});
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      void stopTyping();
    }, 1200);

    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [composer, emitWithAck, selectedChatId, status, stopTyping]);

  const handleSelectChat = async (chatId) => {
    if (chatId === selectedChatId) {
      return;
    }

    await stopTyping();
    setSelectedChatId(chatId);
    setMessages([]);
    setComposer('');
    setEditingMessageId('');
    setThreadError('');
    setTypingLabel('');
  };

  const updateMessageAfterAction = (message) => {
    setMessages((current) => {
      const normalized = normalizeMessage(message, selectedChatId);

      return upsertMessage(current, normalized);
    });
  };

  const handleDeleteChat = async () => {
    if (!selectedChatId || selectedBusy) {
      return;
    }

    const confirmed = window.confirm('Delete this chat?');
    if (!confirmed) {
      return;
    }

    setSelectedBusy(true);
    await stopTyping();

    try {
      if (status === 'connected') {
        await emitWithAck(SOCKET_EVENTS.CHAT.DELETE, {
          chatId: selectedChatId,
        });
      } else {
        await deleteChat(selectedChatId);
      }

      setSelectedChatId('');
      setMessages([]);
      setComposer('');
      setEditingMessageId('');
      setTypingLabel('');
      await loadChats();
    } catch (error) {
      setThreadError(extractErrorMessage(error));
    } finally {
      setSelectedBusy(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/auth', { replace: true });
  };

  const handleSendMessage = async (event) => {
    event.preventDefault();

    const content = composer.trim();
    if ((!content && selectedFiles.length === 0) || !selectedChatId || sending) {
      return;
    }

    setSending(true);
    setThreadError('');

    try {
      const attachments = [];
      if (!editingMessageId) {
        for (const file of selectedFiles) {
          const response = await uploadAttachment(file);
          if (response?.data) attachments.push(response.data);
        }
      }
      if (editingMessageId) {
        if (status === 'connected') {
          const response = await emitWithAck(SOCKET_EVENTS.MESSAGE.EDIT, {
            messageId: editingMessageId,
            content,
          });
          updateMessageAfterAction(response?.data ?? response);
        } else {
          const response = await editMessageRequest(editingMessageId, {
            content,
          });
          updateMessageAfterAction(response?.data ?? response);
        }
      } else if (status === 'connected') {
        const response = await emitWithAck(SOCKET_EVENTS.MESSAGE.SEND, {
          chatId: selectedChatId,
          content,
          attachments,
          clientMessageId: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`,
        });
        updateMessageAfterAction(response?.data ?? response);
      } else {
        const response = await sendMessageRequest({
          chatId: selectedChatId,
          content,
          attachments,
        });
        updateMessageAfterAction(response?.data ?? response);
      }

      setComposer('');
      setSelectedFiles([]);
      setEditingMessageId('');
      await stopTyping();
      await loadChats();
    } catch (error) {
      setThreadError(extractErrorMessage(error));
    } finally {
      setSending(false);
    }
  };

  const handleReaction = async (message, emoji) => {
    const messageId = resolveMessageId(message);
    try {
      if (status === 'connected') {
        const response = await emitWithAck(SOCKET_EVENTS.MESSAGE.REACTION_ADD, { messageId, emoji });
        updateMessageAfterAction(response?.data ?? response);
      } else {
        const response = await reactToMessageRequest(messageId, emoji);
        updateMessageAfterAction(response?.data ?? response);
      }
    } catch (error) {
      setThreadError(extractErrorMessage(error));
    }
  };

  const handleRemoveReaction = async (message) => {
    const messageId = resolveMessageId(message);
    try {
      if (status === 'connected') {
        const response = await emitWithAck(SOCKET_EVENTS.MESSAGE.REACTION_REMOVE, { messageId });
        updateMessageAfterAction(response?.data ?? response);
      } else {
        const response = await removeMessageReactionRequest(messageId);
        updateMessageAfterAction(response?.data ?? response);
      }
    } catch (error) {
      setThreadError(extractErrorMessage(error));
    }
  };

  const handleEditMessage = (message) => {
    setEditingMessageId(resolveMessageId(message));
    setComposer(message?.content || '');
  };

  const handleCancelEdit = async () => {
    setEditingMessageId('');
    setComposer('');
    await stopTyping();
  };

  const handleDeleteMessage = async (messageId) => {
    const confirmed = window.confirm('Delete this message?');
    if (!confirmed) {
      return;
    }

    try {
      if (status === 'connected') {
        const response = await emitWithAck(SOCKET_EVENTS.MESSAGE.DELETE, {
          messageId,
        });

        const deletedMessageId =
          response?.data?.messageId || response?.messageId || messageId;

        setMessages((current) => removeMessage(current, deletedMessageId));
      } else {
        await deleteMessageRequest(messageId);
        setMessages((current) => removeMessage(current, messageId));
      }

      await loadChats();
    } catch (error) {
      setThreadError(extractErrorMessage(error));
    }
  };

  const socketBadgeTone =
    status === 'connected'
      ? 'success'
      : status === 'connecting'
        ? 'warning'
        : 'neutral';

  return (
    <div className="chat-page">
      <aside className="chat-page__sidebar">
        <div className="chat-sidebar__top">
          <p className="chat-sidebar__title">Inbox</p>
          <p className="chat-sidebar__subtitle">
            Your conversations, in one calm place.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge tone={socketBadgeTone}>
              {status === 'connected' ? 'Live' : status === 'connecting' ? 'Connecting' : 'Offline'}
            </Badge>
            <button
              type="button"
              onClick={() => void loadChats()}
              className="rounded border border-white/30 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              Refresh
            </button>
          </div>
        </div>

        <div className="chat-page__searchWrap">
          <input
            className="chat-page__searchInput"
            type="text"
            value={chatFilter}
            onChange={(event) => setChatFilter(event.target.value)}
            placeholder="Search chats"
          />
        </div>

        {chatsError ? (
          <div className="chat-page__banner chat-page__banner--error mx-3 mt-3">
            {chatsError}
          </div>
        ) : null}

        <div className="chat-page__list">
          {chatsLoading ? (
            <div className="px-4 py-4 text-sm text-slate-500">Loading chats...</div>
          ) : null}

          {!chatsLoading && filteredChats.length === 0 ? (
            <div className="px-4 py-4 text-sm text-slate-500">
              No chats match your search.
            </div>
          ) : null}

          {filteredChats.map((chat) => {
            const chatId = resolveChatId(chat);
            const active = chatId === selectedChatId;
            const title = chatTitle(chat, currentUserId);
            const subtitle = chatSubtitle(chat);
            const preview = chat?.lastMessage?.content || 'No messages yet';
            const lastActivity = chat?.lastActivity
              ? messageTime(chat.lastActivity)
              : '';

            return (
              <button
                key={chatId}
                type="button"
                onClick={() => void handleSelectChat(chatId)}
                className={`chat-page__listItem ${active ? 'chat-page__listItem--active' : ''}`}
              >
                <div className="chat-page__avatar">
                  {chat.isGroup ? (
                    avatarLabel(chat.groupName, 'G')
                  ) : chat.user?.profilePicture?.url ? (
                    <img
                      src={chat.user.profilePicture.url}
                      alt={chatTitle(chat, currentUserId)}
                    />
                  ) : (
                    avatarLabel(title)
                  )}
                </div>

                <div className="chat-page__entry">
                  <div className="chat-page__entryTop">
                    <div className="min-w-0">
                      <p className="chat-page__entryName">{title}</p>
                      <p className="chat-page__entryMeta">{subtitle}</p>
                    </div>
                    <span className="text-[11px] text-slate-400">{lastActivity}</span>
                  </div>
                  <p className="chat-page__preview">{preview}</p>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      <section className="chat-page__pane">
        <div className="chat-page__paneHeader">
          <div className="min-w-0">
            <p className="chat-page__paneTitle">{selectedTitle}</p>
            <p className="chat-page__paneSubtitle">{selectedSubtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/app/profile')}
              className="rounded border border-[#bfb6a7] bg-white px-3 py-2 text-sm text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
            >
              Profile
            </button>
            <button
              type="button"
              onClick={() => navigate('/app/search')}
              className="rounded border border-[#bfb6a7] bg-white px-3 py-2 text-sm text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => void loadChats()}
              className="rounded border border-[#bfb6a7] bg-white px-3 py-2 text-sm text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
            >
              Reload
            </button>
            {selectedChatId ? (
              <button
                type="button"
                onClick={() => void handleDeleteChat()}
                disabled={selectedBusy}
                className="rounded border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700 transition hover:border-rose-400 hover:bg-rose-100 disabled:cursor-not-allowed"
              >
                {selectedBusy ? 'Deleting...' : 'Delete'}
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="rounded border border-slate-500 bg-slate-700 px-3 py-2 text-sm text-white transition hover:bg-slate-600"
            >
              Logout
            </button>
          </div>
        </div>

        {threadError ? (
          <div className="chat-page__banner chat-page__banner--error mx-4 mt-4">
            {threadError}
          </div>
        ) : null}

        {typingLabel ? <p className="px-4 pt-3 chat-page__typing">{typingLabel}</p> : null}

        {selectedChatId ? (
          <div ref={threadRef} className="chat-page__thread">
            {messagePagination.hasMore ? (
              <button type="button" onClick={() => void loadOlderMessages()} className="chat-page__loadOlder">
                Load older messages
              </button>
            ) : null}
            {threadLoading ? (
              <div className="text-sm text-slate-500">Loading messages...</div>
            ) : null}

            {!threadLoading && messages.length === 0 ? (
              <div className="text-sm text-slate-500">
                No messages yet. Start the conversation.
              </div>
            ) : null}

            {messages.map((message) => {
              const senderId = resolveUserId(message.sender);
              const ownMessage = senderId === currentUserId;
              const senderName =
                message.sender?.name || message.sender?.username || 'Unknown';

              return (
                <div
                  key={resolveMessageId(message)}
                  className={`chat-page__message ${ownMessage ? 'chat-page__message--own' : ''}`}
                >
                  <div
                    className={`chat-page__bubble ${
                      ownMessage
                        ? 'chat-page__bubble--own'
                        : 'chat-page__bubble--other'
                    }`}
                  >
                    <div className="chat-page__messageMeta">
                      <span>{ownMessage ? 'You' : senderName}</span>
                      <span>{messageTime(message.createdAt)}</span>
                    </div>
                    <div className="chat-page__messageText">{message.content}</div>

                    {message.attachments?.length ? (
                      <div className="mt-2 grid gap-1 text-xs">
                        {message.attachments.map((attachment) => (
                          <a key={attachment.publicId || attachment.url} href={attachment.url} target="_blank" rel="noreferrer" className="underline">
                            {attachment.mimetype || 'Attachment'}
                          </a>
                        ))}
                      </div>
                    ) : null}

                    {message.reactions?.length ? (
                      <div className="mt-2 flex flex-wrap gap-1 text-xs">
                        {message.reactions.map((reaction) => (
                          <button key={`${resolveUserId(reaction.user)}-${reaction.emoji}`} type="button" onClick={() => void handleRemoveReaction(message)} className="rounded-full border border-slate-300 bg-white/70 px-2 py-0.5">
                            {reaction.emoji}
                          </button>
                        ))}
                      </div>
                    ) : null}

                    {message.edited ? (
                      <div className="mt-1 text-[11px] text-slate-500">Edited</div>
                    ) : null}

                    {ownMessage ? (
                      <div className="chat-page__messageActions">
                        <span className="text-slate-500">{message.status}</span>
                        <button
                          type="button"
                          onClick={() => handleEditMessage(message)}
                          className="text-slate-700 underline-offset-4 hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteMessage(resolveMessageId(message))}
                          className="text-rose-700 underline-offset-4 hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    ) : null}
                    {!ownMessage ? (
                      <button type="button" onClick={() => void handleReaction(message, '👍')} className="mt-2 text-slate-600 hover:underline">
                        React 👍
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="chat-page__thread">
            <div className="rounded border border-dashed border-[#c9c1b4] bg-white px-4 py-6 text-sm text-slate-500">
              Select a conversation from the left or start one from Search.
            </div>
          </div>
        )}

        <div className="chat-page__composer">
          {editingMessageId ? (
            <div className="chat-page__banner chat-page__banner--info mb-3 flex items-center justify-between gap-3">
              <span>Editing a message.</span>
              <button
                type="button"
                onClick={() => void handleCancelEdit()}
                className="underline-offset-4 hover:underline"
              >
                Cancel
              </button>
            </div>
          ) : null}

          <form onSubmit={handleSendMessage} className="chat-page__composeForm">
            <textarea
              className="chat-page__input"
              value={composer}
              onChange={(event) => setComposer(event.target.value)}
              placeholder={
                selectedChatId ? 'Type a message' : 'Select a chat to start messaging'
              }
              rows={2}
              disabled={!selectedChatId}
            />
            <label className="chat-page__attach">
              Attach
              <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" multiple onChange={(event) => setSelectedFiles(Array.from(event.target.files || []).slice(0, 10))} />
            </label>
            <button
              type="submit"
              disabled={!selectedChatId || sending || (!composer.trim() && selectedFiles.length === 0)}
              className="chat-page__send"
            >
              {sending ? 'Sending...' : editingMessageId ? 'Update' : 'Send'}
            </button>
          </form>
          {selectedFiles.length ? <p className="chat-page__fileHint">{selectedFiles.length} attachment(s) selected</p> : null}
        </div>
      </section>
    </div>
  );
}

export default ChatsPage;
