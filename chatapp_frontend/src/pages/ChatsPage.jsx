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
import Sidebar from '../components/sidebar/Sidebar';
import ChatWindow from '../components/chat/ChatWindow';
import './ChatsPage.css';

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

const messageTime = (value) =>
  new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));

function ChatsPage() {
  const { user } = useSession();
  const { socket, status, emitWithAck } = useSocket();
  const navigate = useNavigate();
  const location = useLocation();
  const initialChatIdRef = useRef(
    location.state?.chatId ? String(location.state.chatId) : ''
  );
  const typingTimeoutRef = useRef(null);
  const typingActiveRef = useRef(false);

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

  const selectedPeerId = resolveUserId(selectedChat?.user);
  const isOnline = selectedChat && selectedPeerId && onlineUserIds.has(selectedPeerId);

  const filteredChats = useMemo(() => {
    const query = chatFilter.trim().toLowerCase();
    if (!query) {
      return chats;
    }
    return chats.filter((chat) => {
      const title = (chat.isGroup
        ? chat.groupName
        : chat.user?.name || chat.user?.username || 'Direct chat'
      ).toLowerCase();
      return title.includes(query) || (chat.lastMessage?.content || '').toLowerCase().includes(query);
    });
  }, [chatFilter, chats]);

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
      await emitWithAck(SOCKET_EVENTS.MESSAGE.TYPING_STOP, { chatId: selectedChatId });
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
        await emitWithAck(SOCKET_EVENTS.CHAT.JOIN, { chatId: selectedChatId });
      } catch {
        // Keep REST flow usable when the room join is not available.
      }
    };
    void joinSelectedChat();
    return () => {
      emitWithAck(SOCKET_EVENTS.CHAT.LEAVE, { chatId: selectedChatId }).catch(() => {});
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
        setMessages((current) => upsertMessage(current, normalizeMessage(message, selectedChatId)));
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
      setMessages((current) => upsertMessage(current, normalizeMessage(message, selectedChatId)));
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
      emitWithAck(SOCKET_EVENTS.MESSAGE.TYPING_START, { chatId: selectedChatId }).catch(() => {});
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
        await emitWithAck(SOCKET_EVENTS.CHAT.DELETE, { chatId: selectedChatId });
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
          const response = await editMessageRequest(editingMessageId, { content });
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
        const response = await emitWithAck(SOCKET_EVENTS.MESSAGE.DELETE, { messageId });
        const deletedMessageId = response?.data?.messageId || response?.messageId || messageId;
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

  const handleFilesChange = (files) => {
    setSelectedFiles(Array.from(files || []).slice(0, 10));
  };

  const socketBadgeTone =
    status === 'connected' ? 'success' : status === 'connecting' ? 'warning' : 'neutral';

  return (
    <div className="chat-page">
      <Sidebar
        user={user}
        chats={filteredChats}
        selectedChatId={selectedChatId}
        onSelectChat={handleSelectChat}
        searchQuery={chatFilter}
        onSearchChange={setChatFilter}
        currentUserId={currentUserId}
        isLoading={chatsLoading}
        error={chatsError}
        onOpenSearch={() => navigate('/app/search')}
        onOpenProfile={() => navigate('/app/profile')}
        onlineUserIds={onlineUserIds}
      />

      <ChatWindow
        chat={selectedChatId ? {
          ...selectedChat,
          selectedTitle: selectedChat.isGroup
            ? selectedChat.groupName || 'Group chat'
            : selectedChat.user?.name || selectedChat.user?.username || 'Direct chat',
          selectedSubtitle: selectedChat.isGroup
            ? selectedChat.groupDescription || 'Group conversation'
            : selectedChat.user?.username ? `@${selectedChat.user.username}` : 'Private conversation',
        } : null}
        messages={messages}
        currentUserId={currentUserId}
        isOnline={isOnline}
        isLoading={threadLoading}
        hasMore={messagePagination.hasMore}
        onLoadMore={loadOlderMessages}
        typingLabel={typingLabel}
        composer={composer}
        onComposerChange={setComposer}
        onSend={handleSendMessage}
        onReact={handleReaction}
        onEdit={handleEditMessage}
        onDelete={handleDeleteMessage}
        disabled={!selectedChatId}
        isEditing={!!editingMessageId}
        onCancelEdit={handleCancelEdit}
        selectedFiles={selectedFiles}
        onFilesChange={handleFilesChange}
        threadError={threadError}
        onDeleteChat={handleDeleteChat}
        isDeletingChat={selectedBusy}
        socketStatus={status}
        socketBadgeTone={socketBadgeTone}
        onRefreshChats={loadChats}
        onSearch={() => navigate('/app/search')}
        onProfile={() => navigate('/app/profile')}
      />
    </div>
  );
}

export default ChatsPage;
