import apiClient from "./apiClient";

const CHAT_SEND_PATH = "/chat/send";
const CHAT_SEND_ALIAS_PATH = "/chats/send";
const CHAT_DELETE_PATH = "/chat/delete";
const CHAT_DELETE_ALIAS_PATH = "/chats/delete";
const USER_HISTORY_PATH = "/chats/my";
const ADMIN_CONVERSATIONS_PATH = "/chats/admin/conversations";

const pickData = (res) => res?.data?.data ?? {};
const CHAT_REQUEST_CONFIG = { timeout: 15000 };

export const chatApi = {
  async sendUserMessage(message) {
    try {
      return await apiClient.post(CHAT_SEND_PATH, { message }, CHAT_REQUEST_CONFIG);
    } catch (error) {
      if (error?.response?.status === 404) {
        return apiClient.post(CHAT_SEND_ALIAS_PATH, { message }, CHAT_REQUEST_CONFIG);
      }
      throw error;
    }
  },

  async sendAdminMessage(toUserId, message) {
    try {
      return await apiClient.post(CHAT_SEND_PATH, { toUserId, message }, CHAT_REQUEST_CONFIG);
    } catch (error) {
      if (error?.response?.status === 404) {
        return apiClient.post(CHAT_SEND_ALIAS_PATH, { toUserId, message }, CHAT_REQUEST_CONFIG);
      }
      throw error;
    }
  },

  async getUserHistory() {
    return apiClient.get(USER_HISTORY_PATH, CHAT_REQUEST_CONFIG);
  },

  async getAdminConversations() {
    return apiClient.get(ADMIN_CONVERSATIONS_PATH, CHAT_REQUEST_CONFIG);
  },

  async getAdminConversationByUser(userId) {
    return apiClient.get(`${ADMIN_CONVERSATIONS_PATH}/${userId}`, CHAT_REQUEST_CONFIG);
  },

  async deleteAdminConversation(userId) {
    const uid = String(userId || "").trim();
    if (!uid) throw new Error("Thiếu userId để xóa đoạn chat.");
    try {
      return await apiClient.post(CHAT_DELETE_PATH, { toUserId: uid }, CHAT_REQUEST_CONFIG);
    } catch (error) {
      if (error?.response?.status === 404) {
        return apiClient.post(CHAT_DELETE_ALIAS_PATH, { toUserId: uid }, CHAT_REQUEST_CONFIG);
      }
      throw error;
    }
  },

  async deleteUserConversation() {
    try {
      return await apiClient.post(CHAT_DELETE_PATH, {}, CHAT_REQUEST_CONFIG);
    } catch (error) {
      if (error?.response?.status === 404) {
        return apiClient.post(CHAT_DELETE_ALIAS_PATH, {}, CHAT_REQUEST_CONFIG);
      }
      throw error;
    }
  },

  normalizeMessagesFromHistory(res) {
    const data = pickData(res);
    const list = data?.messages || data?.items || data?.rows || data?.chats || (Array.isArray(data) ? data : []);
    if (!Array.isArray(list)) return [];
    return list
      .map((m) => ({
        _id: m?._id || m?.id || null,
        sender: m?.sender || null,
        receiver: m?.receiver || null,
        senderRole: String(m?.senderRole || m?.sender?.role || "").toLowerCase() || null,
        receiverRole: String(m?.receiverRole || m?.receiver?.role || "").toLowerCase() || null,
        message: m?.message || m?.content || "",
        createdAt: m?.createdAt || m?.sentAt || new Date().toISOString(),
      }))
      .filter((m) => m.message);
  },

  normalizeConversations(res) {
    const data = pickData(res);
    const list = data?.conversations || data?.items || data?.rows || (Array.isArray(data) ? data : []);
    if (!Array.isArray(list)) return [];
    return list
      .map((c) => {
      const participants = Array.isArray(c?.participants) ? c.participants : [];
      const nonAdmin = participants.find(
        (p) => String(p?.role || "").toLowerCase() !== "admin" && (p?._id || p?.id)
      );
      const userId =
        c?.user?._id ||
        c?.user?.id ||
        c?.customer?._id ||
        c?.customer?.id ||
        c?.userId ||
        c?.receiverId ||
        c?.toUserId ||
        nonAdmin?._id ||
        nonAdmin?.id ||
        null;

        return {
          id: c?._id || c?.id || null,
          userId,
          user: c?.user || c?.customer || nonAdmin || null,
          lastMessage: c?.lastMessage || c?.latestMessage || c?.last?.message || "",
          lastMessageAt: c?.lastMessageAt || c?.updatedAt || null,
          updatedAt: c?.updatedAt || c?.lastMessageAt || c?.createdAt || null,
          unreadCount: Number(c?.unreadCount || 0),
        };
      })
      .sort((a, b) => {
        const ta = new Date(a?.updatedAt || a?.lastMessageAt || 0).getTime();
        const tb = new Date(b?.updatedAt || b?.lastMessageAt || 0).getTime();
        return tb - ta;
      });
  },
};

