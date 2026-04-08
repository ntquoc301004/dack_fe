import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { useChat } from "../hooks/useChat";
import { useAppStore } from "../store/AppContext";

export default function UserChatPage() {
  const navigate = useNavigate();
  const { user, logout } = useAppStore();
  const [text, setText] = useState("");
  const listRef = useRef(null);

  const {
    loading,
    sending,
    error,
    messages,
    sendMessage,
    retryMessage,
    removeConversation,
    removingConversation,
    refresh,
    isMine,
  } = useChat({
    role: "user",
    user,
    onAuthError: () => {
      logout();
      navigate("/login");
    },
  });

  const onSend = async (e) => {
    e.preventDefault();
    try {
      const content = text.trim();
      if (!content) return;
      await sendMessage(content);
      setText("");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Gửi tin nhắn thất bại.");
    }
  };

  useEffect(() => {
    const container = listRef.current;
    if (!container) return;
    container.scrollTop = container.scrollHeight;
  }, [messages]);

  const onDeleteConversation = async () => {
    const ok = window.confirm("Bạn có chắc muốn xóa toàn bộ đoạn chat với admin?");
    if (!ok) return;
    try {
      await removeConversation();
      toast.success("Đã xóa đoạn chat.");
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || "Không thể xóa đoạn chat.");
    }
  };

  return (
    <section className="container-main py-8">
      <div className="mx-auto max-w-4xl rounded-2xl border bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <div className="flex items-center justify-between gap-3 border-b px-5 py-4 dark:border-slate-700">
          <div>
            <h1 className="text-xl font-bold">Chat với Admin</h1>
            <p className="text-sm text-slate-500">Hỗ trợ đơn hàng, sản phẩm và các vấn đề tài khoản.</p>
          </div>
          <button
            type="button"
            onClick={onDeleteConversation}
            disabled={removingConversation}
            className="rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-60 dark:border-rose-500/40 dark:text-rose-300 dark:hover:bg-rose-900/20"
          >
            {removingConversation ? "Đang xóa..." : "Xóa đoạn chat"}
          </button>
        </div>

        <div ref={listRef} className="h-[480px] space-y-3 overflow-y-auto p-4">
          {loading && (
            <div className="space-y-2">
              <div className="h-9 w-44 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-700" />
              <div className="h-9 w-52 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-700" />
              <div className="h-9 w-36 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-700" />
            </div>
          )}
          {!!error && (
            <div className="mb-2 flex items-center justify-between rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600 dark:bg-rose-950/20">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => refresh()}
                className="text-xs font-semibold underline"
              >
                Thử lại
              </button>
            </div>
          )}
          {!loading && !messages.length && (
            <p className="text-sm text-slate-500">Chưa có tin nhắn. Hãy bắt đầu cuộc trò chuyện.</p>
          )}
          {messages.map((msg) => {
            const mine = isMine(msg);
            return (
              <div key={msg._id || msg.tempId} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${
                    mine
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-100"
                  }`}
                >
                  <p>{msg.message}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <p className={`text-[10px] ${mine ? "text-white/70" : "text-slate-400"}`}>
                    {new Date(msg.createdAt).toLocaleString("vi-VN")}
                    </p>
                    {msg.pending && <span className="text-[10px] opacity-80">Đang gửi...</span>}
                    {msg.failed && (
                      <button
                        type="button"
                        onClick={() => retryMessage(msg.tempId)}
                        className="text-[10px] font-semibold text-amber-300 underline"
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

        <form onSubmit={onSend} className="flex gap-2 border-t p-4 dark:border-slate-700">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="flex-1 rounded-xl border px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900"
            placeholder="Nhập nội dung..."
          />
          <button
            disabled={sending || !text.trim()}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {sending ? "Đang gửi..." : "Gửi"}
          </button>
        </form>
      </div>
    </section>
  );
}

