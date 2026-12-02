import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";
import { useAuth } from "../../context/useAuth";
import { createSocketConnection } from "../../socket";
import "./Messages.css";

export default function Messages() {
  const { token } = useAuth();
  const socketRef = useRef(null);
  const bottomRef = useRef(null);

  const navigate = useNavigate();

  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState("");
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");

  const [clientsLoading, setClientsLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [upgradeRequired, setUpgradeRequired] = useState(false);

  // Load assigned clients
  useEffect(() => {
    const fetchClients = async () => {
      try {
        setError("");

        const response = await axiosInstance.get(
          "/therapists/my-clients"
        );

        const loadedClients = response.data.clients || [];
        setClients(loadedClients);

        if (loadedClients.length > 0) {
  setLoading(true);
  setSelectedClient(loadedClients[0]._id);
} else {
  setLoading(false);
}
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load clients."
        );
      } finally {
        setClientsLoading(false);
      }
    };

    fetchClients();
  }, []);

  // Load selected client's conversation
  const fetchMessages = useCallback(async () => {
  if (!selectedClient) return;

  try {
    const response = await axiosInstance.get(
      `/messages/conversation?clientId=${selectedClient}&markRead=true`
    );

    setMessages(response.data.messages || []);
    setError("");
    setUpgradeRequired(false);

    window.dispatchEvent(new Event("unread-messages-updated"));
  } catch (err) {
    if (err.response?.data?.code === "UPGRADE_REQUIRED") {
      setUpgradeRequired(true);
      setMessages([]);
    } else {
      setError(
        err.response?.data?.message || "Unable to load messages."
      );
      setMessages([]);
    }
  } finally {
    setLoading(false);
  }
}, [selectedClient]);

useEffect(() => {
  if (!selectedClient) return;

  let cancelled = false;

  const loadMessages = async () => {
    try {
      const response = await axiosInstance.get(
        `/messages/conversation?clientId=${selectedClient}&markRead=true`
      );

      if (cancelled) return;

      setMessages(response.data.messages || []);
      setError("");
      setUpgradeRequired(false);

      window.dispatchEvent(new Event("unread-messages-updated"));
    } catch (err) {
      if (cancelled) return;

      if (err.response?.data?.code === "UPGRADE_REQUIRED") {
        setUpgradeRequired(true);
        setMessages([]);
      } else {
        setError(
          err.response?.data?.message || "Unable to load messages."
        );
        setMessages([]);
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  };

  loadMessages();

  return () => {
    cancelled = true;
  };
}, [selectedClient]);

  // Real-time Socket.IO connection
  useEffect(() => {
    if (!token || !selectedClient || upgradeRequired) {
      return;
    }

    const socket = createSocketConnection(token);

    if (!socket) return;

    socketRef.current = socket;

    socket.on("new-message", (newMessage) => {
  if (
    String(newMessage.client) !== String(selectedClient)
  ) {
    return;
  }

  // Reload the conversation and mark incoming messages as read
  fetchMessages();
});

    socket.on("connect_error", (err) => {
      console.error(
        "Socket connection error:",
        err.message
      );
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token, selectedClient, upgradeRequired, fetchMessages]);

  // Scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  // Send therapist reply
  const handleSend = async (e) => {
    e.preventDefault();

    if (!message.trim() || !selectedClient || sending) {
      return;
    }

    try {
      setSending(true);
      setError("");

      const response = await axiosInstance.post("/messages", {
        clientId: selectedClient,
        message: message.trim(),
      });

      setMessages((previous) => [
        ...previous,
        response.data.data,
      ]);

      setMessage("");
    } catch (err) {
      if (err.response?.data?.code === "UPGRADE_REQUIRED") {
        setUpgradeRequired(true);
      } else {
        setError(
          err.response?.data?.message ||
            "Unable to send message."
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

  const activeClient = clients.find(
    (client) => client._id === selectedClient
  );

  return (
    <section className="therapist-content">
      <div className="therapist-messages-welcome">
        <p>CLIENT COMMUNICATION</p>
        <h1>Messages</h1>
        <p>Communicate with your assigned clients.</p>
      </div>

      <div className="therapist-chat">
        <div className="therapist-chat-header">
          <div>
            <h3>Conversations</h3>
            <span>
              {activeClient
                ? `Chat with ${activeClient.name}`
                : "Select a client to start"}
            </span>
          </div>

          <button
            type="button"
         onClick={() => {
  setLoading(true);
  fetchMessages();
}}
            disabled={loading || !selectedClient}
          >
            Refresh
          </button>
        </div>

        <div className="therapist-chat-selector">
          <label htmlFor="message-client">
            Select Client
          </label>

          <select
            id="message-client"
            value={selectedClient}
            onChange={(e) => {
  setMessages([]);
  setError("");
  setLoading(true);
  setSelectedClient(e.target.value);
}}
            disabled={clientsLoading || clients.length === 0}
          >
            <option value="">Choose a client</option>

            {clients.map((client) => (
              <option key={client._id} value={client._id}>
                {client.name} ({client.email})
              </option>
            ))}
          </select>
        </div>

        {upgradeRequired ? (
          <div className="messages-upgrade-prompt">
            <h2>Upgrade Required</h2>

            <p>
              Messaging is not included in your current
              subscription plan.
            </p>

            <p>
              Upgrade your subscription to communicate
              with your clients through Unfazed.
            </p>

            <button
              type="button"
              onClick={() =>
                navigate("/therapist/subscription")
              }
            >
              View Subscription Plans
            </button>
          </div>
        ) : (
          <>
            <div className="therapist-chat-body">
              {clientsLoading && (
                <p className="therapist-chat-info">
                  Loading clients...
                </p>
              )}

              {!clientsLoading && clients.length === 0 && (
                <div className="therapist-chat-empty">
                  <h3>No clients yet</h3>
                  <p>
                    Your assigned clients will appear here.
                  </p>
                </div>
              )}

              {loading && (
                <p className="therapist-chat-info">
                  Loading messages...
                </p>
              )}

              {!loading && error && (
                <p className="therapist-chat-error">
                  {error}
                </p>
              )}

              {!loading &&
                !error &&
                selectedClient &&
                messages.length === 0 && (
                  <div className="therapist-chat-empty">
                    <h3>No messages yet</h3>
                    <p>
                      Start a conversation with this client.
                    </p>
                  </div>
                )}

              {!loading &&
                messages.map((item) => {
                  const isTherapist =
                    item.senderType === "therapist";

                  return (
                    <div
                      key={item._id}
                      className={
                        isTherapist
                          ? "therapist-message-row sent"
                          : "therapist-message-row received"
                      }
                    >
                      <div className="therapist-message-bubble">
                        <p>{item.message}</p>
                        <span>
                          {formatTime(item.createdAt)}
                        </span>
                      </div>
                    </div>
                  );
                })}

              <div ref={bottomRef} />
            </div>

            <form
              className="therapist-chat-form"
              onSubmit={handleSend}
            >
              <input
                type="text"
                value={message}
                onChange={(e) =>
                  setMessage(e.target.value)
                }
                placeholder="Type your reply..."
                maxLength={5000}
                disabled={!selectedClient || sending}
              />

              <button
                type="submit"
                disabled={
                  sending ||
                  !message.trim() ||
                  !selectedClient
                }
              >
                {sending ? "Sending..." : "Send"}
              </button>
            </form>
          </>
        )}
      </div>
    </section>
  );
}

