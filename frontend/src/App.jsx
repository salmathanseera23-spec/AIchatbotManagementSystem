import { useEffect, useState } from "react";

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  // NEW: chatbot + conversation state
  const [chatbots, setChatbots] = useState([]);
  const [selectedChatbotId, setSelectedChatbotId] = useState(null);
  const [conversationId, setConversationId] = useState(null);

  // load messages for a given conversation
  async function refreshMessages(convId = conversationId) {
    if (!convId) return;
    try {
      const res = await fetch(
        `http://127.0.0.1:8000/api/conversations/${convId}/messages/`
      );
      if (!res.ok) {
        console.error("Failed to load messages", res.status);
        return;
      }
      const data = await res.json();
      setMessages(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching messages", err);
    }
  }

  // create a conversation for a chatbot and load its messages
  async function ensureConversationForChatbot(botId) {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/conversations/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatbot: botId, title: "Demo Conversation" }),
      });
      if (!res.ok) {
        console.error("Failed to create conversation", res.status);
        return;
      }
      const data = await res.json();
      setConversationId(data.id);
      await refreshMessages(data.id);
    } catch (err) {
      console.error("Error creating conversation", err);
    }
  }

  // on first load: get chatbots and pick the first one
  useEffect(() => {
    async function init() {
      try {
        const res = await fetch("http://127.0.0.1:8000/api/chatbots/");
        if (!res.ok) {
          console.error("Failed to load chatbots", res.status);
          return;
        }
        const data = await res.json();
        setChatbots(Array.isArray(data) ? data : []);
        if (data.length > 0) {
          const firstId = data[0].id;
          setSelectedChatbotId(firstId);
          await ensureConversationForChatbot(firstId);
        }
      } catch (err) {
        console.error("Error loading chatbots", err);
      }
    }
    init();
  }, []);

  async function handleSend(e) {
    e.preventDefault();
    if (!input.trim() || !conversationId) return;

    const payload = {
      conversation: conversationId,
      role: "user",
      content: input,
    };

    try {
      const res = await fetch("http://127.0.0.1:8000/api/messages_no_csrf/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        console.error("Send failed", res.status);
        return;
      }
      setInput("");
      await refreshMessages();
    } catch (err) {
      console.error("Error sending message", err);
    }
  }

  // when user changes chatbot from dropdown
  async function handleChatbotChange(e) {
    const id = Number(e.target.value);
    setSelectedChatbotId(id);
    setMessages([]); // clear old messages
    await ensureConversationForChatbot(id);
  }

  return (
    <div
      style={{
        width: "100%",
        display: "flex",
        justifyContent: "center",
        padding: "20px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "750px",
          background: "#ffffff",
          borderRadius: "12px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          padding: "20px 24px",
        }}
      >
        {/* NEW: chatbot selector */}
        <div style={{ marginBottom: "12px", display: "flex", gap: "8px" }}>
          <label style={{ fontWeight: "600" }}>Choose Chatbot:</label>
          <select
            value={selectedChatbotId || ""}
            onChange={handleChatbotChange}
            style={{
              padding: "6px 8px",
              borderRadius: "8px",
              border: "1px solid #ccc",
              flex: 1,
            }}
          >
            {chatbots.length === 0 && (
              <option value="">No chatbots available</option>
            )}
            {chatbots.map((bot) => (
              <option key={bot.id} value={bot.id}>
                {bot.name}
              </option>
            ))}
          </select>
        </div>

        <h2 style={{ textAlign: "center", marginBottom: "16px" }}>
          AI Chatbot Management System
        </h2>

        <div
          style={{
            borderRadius: "16px",
            padding: "16px",
            background: "#f5f5f5",
            height: "350px",
            overflowY: "auto",
          }}
        >
          {messages.map((m) => (
            <div
              key={m.id}
              style={{
                display: "flex",
                justifyContent: m.role === "user" ? "flex-end" : "flex-start",
                marginBottom: "8px",
              }}
            >
              <div
                style={{
                  maxWidth: "70%",
                  padding: "10px 14px",
                  borderRadius: "16px",
                  background: m.role === "user" ? "#800000" : "#ffcc9a",
                  color: m.role === "user" ? "white" : "black",
                }}
              >
                {m.content}
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleSend}
          style={{ marginTop: "16px", display: "flex", gap: "8px" }}
        >
          <input
            style={{
              flex: 1,
              padding: "10px 12px",
              borderRadius: "16px",
              border: "1px solid #ccc",
            }}
            placeholder="Type your message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button
            type="submit"
            style={{
              padding: "10px 18px",
              borderRadius: "16px",
              border: "none",
              background: "#C99700", // deep yellow‑ochre
              color: "#fff",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}

export default App;
