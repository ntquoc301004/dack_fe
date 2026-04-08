import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { useChat } from "../hooks/useChat";
import { useAppStore } from "../store/AppContext";

export default function AdminChatPage() {
  const navigate = useNavigate();
  const { user, logout } = useAppStore();
  const [text, setText] = useState("");
  const listRef = useRef(null);
  const {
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
    isMine,
  } = useChat({
    role: "admin",
    user,
    onAuthError: () => {
      logout();
      navigate("/login");
    },
  });

  useEffect(() => {
    if (activeUserId) return;
    const firstValid = conversations.find((c) => c?.userId);
    if (firstValid?.userId) setActiveUserId(firstValid.userId);
  }, [activeUserId, conversations, setActiveUserId]);

  const onSend = async (e) => {
    e.preventDefault();
    try {
      const content = text.trim();
      if (!content || !activeUserId) return;
      await sendMessage(content);
      setText("");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Gửi tin nhắn thất bại.");
    }
  };

  const onDeleteConversation = async () => {
    if (!activeUserId) return;
    const ok = window.confirm("Bạn có chắc muốn xóa đoạn chat của khách hàng này?");
    if (!ok) return;
    try {
      await removeConversation(activeUserId);
      toast.success("Đã xóa đoạn chat.");
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message || "Không thể xóa đoạn chat.");
    }
  };

  useEffect(() => {
    const container = listRef.current;
    if (!container) return;
    container.scrollTop = container.scrollHeight;
  }, [messages]);

  return (
    <section className="container-main py-8">
      <div className="overflow-hidden rounded-2xl border border-slate-700 bg-[#1f2740] shadow-sm">
        <div className="border-b border-slate-700 px-5 py-4">
          <h1 className="text-xl font-bold text-white">Chat khách hàng</h1>
          <p className="text-sm text-slate-300">Quản lý hội thoại hỗ trợ từ người dùng.</p>
        </div>

        <div className="grid h-[620px] md:grid-cols-[250px_1fr]">
          <aside className="border-r border-slate-700 bg-[#1b233a] p-3">
            {loading && <p className="text-sm text-slate-400">Đang tải...</p>}
            <div className="h-full space-y-2 overflow-y-auto pr-1">
              {!!error && (
                <div className="mb-1 flex items-center justify-between rounded-lg bg-rose-500/10 px-2 py-1 text-[11px] text-rose-200">
                  <span className="line-clamp-1">{error}</span>
                  <button type="button" onClick={() => refresh()} className="underline">
                    Thử lại
                  </button>
                </div>
              )}
              {conversations.map((conv) => (
                <button
                  key={conv.userId || conv.id || conv.user?._id || conv.user?.id}
                  type="button"
                  onClick={() => setActiveUserId(conv.userId || null)}
                  className={`w-full rounded-lg border px-2.5 py-2 text-left ${
                    activeUserId === conv.userId
                      ? "border-indigo-500 bg-indigo-500/20"
                      : "border-slate-700 bg-[#222c49] hover:bg-slate-700/60"
                  }`}
                >
                  <p className="line-clamp-1 text-base font-semibold text-white">
                    {conv.user?.name || conv.user?.email || "Khách hàng"}
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-sm text-slate-400">{conv.lastMessage || "Chưa có tin nhắn"}</p>
                  {!conv.userId && (
                    <p className="mt-1 text-[10px] text-amber-400">
                      Không xác định được userId để phản hồi.
                    </p>
                  )}
                </button>
              ))}
              {!conversations.length && !loading && (
                <p className="text-sm text-slate-400">Chưa có cuộc trò chuyện nào.</p>
              )}
            </div>
          </aside>

          <div className="flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-700 bg-[#1f2740] px-4 py-2">
              <p className="text-xs text-slate-300">
                {activeUserId ? `Đang trò chuyện với: ${activeUserId}` : "Chọn một hội thoại để phản hồi"}
              </p>
              <button
                type="button"
                onClick={onDeleteConversation}
                disabled={!activeUserId || removingConversation}
                className="rounded-lg border border-rose-500/50 px-3 py-1 text-xs font-semibold text-rose-300 hover:bg-rose-500/10 disabled:opacity-60"
              >
                {removingConversation ? "Đang xóa..." : "Xóa đoạn chat"}
              </button>
            </div>
            <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-[#232b46] p-4 pr-2">
              {!activeUserId && <p className="text-sm text-slate-300">Chọn một cuộc trò chuyện để bắt đầu.</p>}
              {messages.map((msg) => {
                const mine = isMine(msg);
                return (
                  <div key={msg._id || msg.tempId} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm shadow ${
                        mine
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-600/70 text-slate-100"
                      }`}
                    >
                      <p>{msg.message}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <p className={`text-[10px] ${mine ? "text-white/70" : "text-slate-300"}`}>
                        {new Date(msg.createdAt).toLocaleString("vi-VN")}
                        </p>
                        {msg.pending && <span className="text-[10px] opacity-80">Đang gửi...</span>}
                        {msg.failed && (
                          <button
                            type="button"
                            onClick={() => retryMessage(msg.tempId)}
                            className="text-[10px] font-semibold text-amber-200 underline"
                          >
                            Gửi lại
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <form onSubmit={onSend} className="flex gap-2 border-t border-slate-700 bg-[#1f2740] p-4">
              {!activeUserId && (
                <div className="mr-2 rounded-md bg-amber-500/10 px-2 py-1 text-xs text-amber-300">
                  Chưa chọn user hợp lệ để phản hồi.
                </div>
              )}
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                disabled={!activeUserId}
                className="flex-1 rounded-xl border border-slate-700 bg-[#101a35] px-3 py-2 text-sm text-white placeholder:text-slate-400"
                placeholder={activeUserId ? "Nhập nội dung phản hồi..." : "Chọn cuộc trò chuyện..."}
              />
              <button
                disabled={!activeUserId || sending || !text.trim()}
                className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
              >
                {sending ? "Đang gửi..." : "Gửi"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

