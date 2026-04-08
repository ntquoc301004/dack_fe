import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { chatApi } from "../services/chatApi";
import { connectChatSocket, disconnectChatSocket, getChatSocket } from "../services/chatSocket";

function dedupeMessages(list) {
  const seen = new Set();
  const out = [];
  for (let i = 0; i < list.length; i += 1) {
    const msg = list[i];
    const key = msg?._id || msg?.tempId;
    if (!key) continue;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(msg);
  }
  return out.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}

function mapIncomingMessage(raw) {
  if (!raw) return null;
  return {
    _id: raw?._id || raw?.id || null,
    sender: raw?.sender || null,
    receiver: raw?.receiver || null,
    senderRole: String(raw?.senderRole || raw?.sender?.role || "").toLowerCase() || null,
    receiverRole: String(raw?.receiverRole || raw?.receiver?.role || "").toLowerCase() || null,
    message: raw?.message || raw?.content || "",
    createdAt: raw?.createdAt || raw?.sentAt || new Date().toISOString(),
  };
}

function pickCreatedMessageFromSendResponse(res) {
  const fromData = mapIncomingMessage(res?.data?.data?.message || res?.data?.data);
  if (fromData?.message) return fromData;

  const list = chatApi.normalizeMessagesFromHistory(res);
  if (!list.length) return null;
  return list[list.length - 1];
}

export function useChat({ role, user, onAuthError }) {
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [removingConversation, setRemovingConversation] = useState(false);
  const [messages, setMessages] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [activeUserId, setActiveUserId] = useState(null);
  const [error, setError] = useState("");
  const mountedRef = useRef(false);
  const socketReadyRef = useRef(false);

  const myId = useMemo(() => user?._id || user?.id || null, [user]);
  const isAdmin = role === "admin";

  const handleApiError = useCallback(
    (err) => {
      const timeout = err?.code === "ECONNABORTED" || /timeout/i.test(String(err?.message || ""));
      const message = timeout
        ? "Mất kết nối, đang thử lại..."
        : err?.response?.data?.message || err?.message || "Có lỗi xảy ra.";
      setError(message);
      if (err?.response?.status === 401) onAuthError?.();
      return message;
    },
    [onAuthError]
  );

  const loadUserHistory = useCallback(async () => {
    try {
      const res = await chatApi.getUserHistory();
      const list = chatApi.normalizeMessagesFromHistory(res);
      if (!mountedRef.current) return;
      setMessages(dedupeMessages(list));
      setError("");
    } catch (err) {
      handleApiError(err);
    }
  }, [handleApiError]);

  const loadAdminConversations = useCallback(async () => {
    try {
      const res = await chatApi.getAdminConversations();
      const list = chatApi.normalizeConversations(res);
      if (!mountedRef.current) return;
      setConversations(list);
      if (!activeUserId && list.length) {
        const firstValid = list.find((item) => item?.userId);
        if (firstValid?.userId) setActiveUserId(firstValid.userId);
      }
      setError("");
    } catch (err) {
      handleApiError(err);
    }
  }, [activeUserId, handleApiError]);

  const loadAdminMessages = useCallback(
    async (userId) => {
      if (!userId) return;
      try {
        const res = await chatApi.getAdminConversationByUser(userId);
        const list = chatApi.normalizeMessagesFromHistory(res);
        if (!mountedRef.current) return;
        setMessages(dedupeMessages(list));
        setError("");
      } catch (err) {
        handleApiError(err);
      }
    },
    [handleApiError]
  );

  const emitSocketSend = useCallback(
    (payload) =>
      new Promise((resolve, reject) => {
        const socket = getChatSocket();
        if (!socket?.connected) {
          reject(new Error("SOCKET_DISCONNECTED"));
          return;
        }
        let completed = false;
        const timer = setTimeout(() => {
          if (completed) return;
          completed = true;
          reject(new Error("SOCKET_ACK_TIMEOUT"));
        }, 8000);

        socket.emit("chat:send", payload, (ack) => {
          if (completed) return;
          completed = true;
          clearTimeout(timer);
          if (ack?.success === false) {
            reject(new Error(ack?.message || "Gửi tin nhắn thất bại."));
            return;
          }
          resolve(ack);
        });
      }),
    []
  );

  const refresh = useCallback(async () => {
    if (isAdmin) {
      await loadAdminConversations();
      if (activeUserId) await loadAdminMessages(activeUserId);
      return;
    }
    await loadUserHistory();
  }, [activeUserId, isAdmin, loadAdminConversations, loadAdminMessages, loadUserHistory]);

  const appendIncoming = useCallback((incoming) => {
    const msg = mapIncomingMessage(incoming);
    if (!msg || !msg.message || !msg._id) return;
    setMessages((prev) => {
      const idx = prev.findIndex((m) => {
        if (!m?.pending) return false;
        const sameText = String(m.message || "").trim() === String(msg.message || "").trim();
        const a = new Date(m.createdAt || 0).getTime();
        const b = new Date(msg.createdAt || Date.now()).getTime();
        const closeTime = Math.abs(a - b) <= 5000;
        const aSender = m?.sender?._id || m?.sender?.id;
        const bSender = msg?.sender?._id || msg?.sender?.id;
        const sameSender = Boolean(aSender && bSender && aSender === bSender);
        return sameText && closeTime && sameSender;
      });

      if (idx >= 0) {
        const cloned = [...prev];
        cloned[idx] = { ...msg, tempId: cloned[idx].tempId, pending: false, failed: false };
        return dedupeMessages(cloned);
      }
      return dedupeMessages([...prev, msg]);
    });
  }, []);

  const sendMessage = useCallback(
    async (text) => {
      const message = String(text || "").trim();
      if (!message) return;
      setSending(true);
      setError("");

      const tempId = `tmp_${Date.now()}_${Math.random().toString(16).slice(2)}`;
      const optimistic = {
        _id: null,
        tempId,
        sender: { _id: myId, role: isAdmin ? "admin" : "user" },
        senderRole: isAdmin ? "admin" : "user",
        receiverRole: isAdmin ? "user" : "admin",
        message,
        createdAt: new Date().toISOString(),
        pending: true,
        failed: false,
      };
      setMessages((prev) => dedupeMessages([...prev, optimistic]));

      try {
        let created = null;
        const socketPayload = isAdmin ? { toUserId: activeUserId, message } : { message };
        const socket = getChatSocket();

        // Socket-first; chỉ fallback REST khi socket mất kết nối.
        if (socket?.connected && socketReadyRef.current) {
          const ack = await emitSocketSend(socketPayload);
          created = mapIncomingMessage(ack?.data?.message || ack?.data);
        } else {
          const res = isAdmin
            ? await chatApi.sendAdminMessage(activeUserId, message)
            : await chatApi.sendUserMessage(message);
          created = pickCreatedMessageFromSendResponse(res);
        }

        setMessages((prev) => {
          const removed = prev.filter((m) => m.tempId !== tempId);
          if (!created || !created.message) {
            return dedupeMessages(
              removed.concat([{ ...optimistic, pending: false, failed: false, _id: tempId }])
            );
          }
          return dedupeMessages([...removed, { ...created, pending: false, failed: false }]);
        });

        const sock = getChatSocket();
        if (sock?.connected) sock.emit("chat:markRead");
      } catch (err) {
        handleApiError(err);
        setMessages((prev) =>
          prev.map((m) => (m.tempId === tempId ? { ...m, pending: false, failed: true } : m))
        );
      } finally {
        setSending(false);
      }
    },
    [activeUserId, handleApiError, isAdmin, myId]
  );

  const retryMessage = useCallback(
    async (tempId) => {
      const target = messages.find((m) => m.tempId === tempId);
      if (!target?.message) return;
      setMessages((prev) => prev.filter((m) => m.tempId !== tempId));
      await sendMessage(target.message);
    },
    [messages, sendMessage]
  );

  const removeConversation = useCallback(
    async (userId) => {
      const uid = String(userId || "").trim();
      if (isAdmin && !uid) return;
      setRemovingConversation(true);

      const prevConversations = conversations;
      const prevMessages = messages;
      const prevActive = activeUserId;
      if (isAdmin) {
        const nextConversations = conversations.filter((c) => String(c?.userId || "") !== uid);
        const nextActive = nextConversations.find((c) => c?.userId)?.userId || null;
        setConversations(nextConversations);
        if (String(activeUserId || "") === uid) {
          setMessages([]);
          setActiveUserId(nextActive);
        }
      } else {
        setMessages([]);
      }

      try {
        if (isAdmin) {
          await chatApi.deleteAdminConversation(uid);
          await loadAdminConversations();
          if (activeUserId && String(activeUserId) !== uid) await loadAdminMessages(activeUserId);
        } else {
          await chatApi.deleteUserConversation();
          await loadUserHistory();
        }
      } catch (err) {
        setConversations(prevConversations);
        setMessages(prevMessages);
        setActiveUserId(prevActive);
        handleApiError(err);
        throw err;
      } finally {
        setRemovingConversation(false);
      }
    },
    [
      activeUserId,
      conversations,
      handleApiError,
      isAdmin,
      loadAdminConversations,
      loadAdminMessages,
      loadUserHistory,
      messages,
    ]
  );

  useEffect(() => {
    mountedRef.current = true;
    setLoading(true);
    const bootstrap = async () => {
      if (isAdmin) {
        await loadAdminConversations();
      } else {
        await loadUserHistory();
      }
    };
    bootstrap().finally(() => {
      if (mountedRef.current) setLoading(false);
    });
    return () => {
      mountedRef.current = false;
    };
  }, [isAdmin, loadAdminConversations, loadUserHistory]);

  useEffect(() => {
    if (!isAdmin || !activeUserId) return;
    loadAdminMessages(activeUserId);
  }, [activeUserId, isAdmin, loadAdminMessages]);

  useEffect(() => {
    const socket = connectChatSocket();
    const handleMessage = (payload) => appendIncoming(payload);
    const handleConnectError = (err) => {
      socketReadyRef.current = false;
      setError(err?.message || "Không thể kết nối realtime.");
    };
    const handleConnect = () => {
      socketReadyRef.current = true;
    };
    const handleDisconnect = () => {
      socketReadyRef.current = false;
    };

    if (socket.connected) socketReadyRef.current = true;
    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("chat:message", handleMessage);
    socket.on("connect_error", handleConnectError);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("chat:message", handleMessage);
      socket.off("connect_error", handleConnectError);
      socketReadyRef.current = false;
      disconnectChatSocket();
    };
  }, [appendIncoming]);

  return {
    loading,
    sending,
    error,
    messages,
    conversations,
    activeUserId,
    setActiveUserId,
    sendMessage,
    retryMessage,
    removeConversation,
    removingConversation,
    refresh,
    isMine: (msg) => {
      if (isAdmin) return msg?.senderRole === "admin" || msg?.sender?._id === myId;
      return msg?.senderRole === "user" || msg?.sender?._id === myId;
    },
  };
}

