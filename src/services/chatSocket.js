import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

let socket = null;

function getTokenVariants() {
  const token = localStorage.getItem("access_token");
  if (!token) return { bearer: "", raw: "" };
  return {
    bearer: `Bearer ${token}`,
    raw: token,
  };
}

export function connectChatSocket() {
  if (socket?.connected) return socket;

  const { bearer, raw } = getTokenVariants();
  socket = io(SOCKET_URL, {
    transports: ["websocket"],
    autoConnect: true,
    auth: {
      token: bearer || raw,
      rawToken: raw,
    },
    extraHeaders: bearer ? { Authorization: bearer } : undefined,
  });

  return socket;
}

export function getChatSocket() {
  return socket;
}

export function disconnectChatSocket() {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
}

