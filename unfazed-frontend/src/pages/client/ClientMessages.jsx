
import { useCallback, useEffect, useRef, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import { useAuth } from "../../context/useAuth";
import { createSocketConnection } from "../../socket";
import "./ClientMessages.css";

export default function ClientMessages({ onUnreadCountChange }) {
  const { token } = useAuth();

  const socketRef = useRef(null);
  const bottomRef = useRef(null);

  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [upgradeRequired, setUpgradeRequired] = useState(false);

  const fetchMessages = useCallback(async () => {
    try {
      const response = await axiosInstance.get(
        "/messages/conversation?markRead=true"
      );

      setMessages(response.data.messages || []);
      setError("");
      setUpgradeRequired(false);

      if (onUnreadCountChange) {
        await onUnreadCountChange();
      }
    } catch (err) {
      if (err.response?.data?.code === "UPGRADE_REQUIRED") {
        setUpgradeRequired(true);
        setMessages([]);
      } else {
        setError(
          err.response?.data?.message || "Unable to load messages."
        );
      }
    } finally {
      setLoading(false);
    }
  }, [onUnreadCountChange]);

  // Load messages
  useEffect(() => {
  let cancelled = false;

  axiosInstance
    .get("/messages/conversation?markRead=true")
    .then(async (response) => {
      if (cancelled) return;

      setMessages(response.data.messages || []);
      setError("");
      setUpgradeRequired(false);

      if (onUnreadCountChange) {
        await onUnreadCountChange();
      }
    })
    .catch((err) => {
      if (cancelled) return;

      if (err.response?.data?.code === "UPGRADE_REQUIRED") {
        setUpgradeRequired(true);
        setMessages([]);
      } else {
        setError(
          err.response?.data?.message || "Unable to load messages."
        );
      }
    })
    .finally(() => {
      if (!cancelled) {
        setLoading(false);
      }
    });

  return () => {
    cancelled = true;
  };
}, [onUnreadCountChange]);

  // Real-time messages
  useEffect(() => {
    if (!token || upgradeRequired) return;

    const socket = createSocketConnection(token);

    if (!socket) return;

    socketRef.current = socket;

    const handleNewMessage = () => {
      fetchMessages();
    };

    const handleConnectError = (err) => {
      console.error("Socket connection error:", err.message);
    };

    socket.on("new-message", handleNewMessage);
    socket.on("connect_error", handleConnectError);

    return () => {
      socket.off("new-message", handleNewMessage);
      socket.off("connect_error", handleConnectError);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token, upgradeRequired, fetchMessages]);

  // Scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  const handleRefresh = () => {
    setLoading(true);
    setError("");
    fetchMessages();
  };

  const handleSend = async (e) => {
    e.preventDefault();

    if (!message.trim() || sending || upgradeRequired) return;

    try {
      setSending(true);
      setError("");

      const response = await axiosInstance.post("/messages", {
        message: message.trim(),
      });

      setMessages((previous) => {
        const alreadyExists = previous.some(
          (item) => item._id === response.data.data._id
        );

        if (alreadyExists) return previous;

        return [...previous, response.data.data];
      });

      setMessage("");
    } catch (err) {
      if (err.response?.data?.code === "UPGRADE_REQUIRED") {
        setUpgradeRequired(true);
        setMessages([]);
      } else {
        setError(
          err.response?.data?.message || "Unable to send message."
        );
      }
    } finally {
      setSending(false);
    }
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <section className="client-content">
      <div className="client-welcome">
        <p>YOUR CONVERSATIONS</p>
        <h1>Messages</h1>
        <p>Stay connected with your assigned therapist.</p>
      </div>

      <div className="client-chat">
        <div className="client-chat-header">
          <div>
            <h3>Your Therapist</h3>
            <span>Conversation</span>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
          >
            Refresh
          </button>
        </div>

        <div className="client-chat-body">
          {loading && (
            <p className="client-chat-info">
              Loading messages...
            </p>
          )}

          {!loading && upgradeRequired && (
            <div className="client-upgrade-message">
              <span>✉</span>
              <h3>Messaging Unavailable</h3>
              <p>
                Messaging is not currently included in your
                therapist's subscription plan.
              </p>
              <p>
                Please contact your therapist for more information.
              </p>
            </div>
          )}

          {!loading && !upgradeRequired && error && (
            <p className="client-chat-error">{error}</p>
          )}

          {!loading &&
            !upgradeRequired &&
            !error &&
            messages.length === 0 && (
              <div className="client-chat-empty">
                <span>✉</span>
                <h3>No messages yet</h3>
                <p>
                  Start a conversation with your assigned therapist.
                </p>
              </div>
            )}

          {!loading &&
            !upgradeRequired &&
            messages.map((item) => {
              const isClient = item.senderType === "client";

              return (
                <div
                  key={item._id}
                  className={
                    isClient
                      ? "client-message-row sent"
                      : "client-message-row received"
                  }
                >
                  <div className="client-message-bubble">
                    <p>{item.message}</p>
                    <span>{formatTime(item.createdAt)}</span>
                  </div>
                </div>
              );
            })}

          <div ref={bottomRef} />
        </div>

        {!upgradeRequired && (
          <form
            className="client-chat-form"
            onSubmit={handleSend}
          >
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your message..."
              maxLength={5000}
              disabled={sending}
            />

            <button
              type="submit"
              disabled={sending || !message.trim()}
            >
              {sending ? "Sending..." : "Send"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
