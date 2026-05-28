import { useState, useRef, useEffect } from "react";
import api from "../utils/api";
import ReactMarkdown from "react-markdown";
import { Copy, Download, User, FileText, Bot } from "lucide-react";

export default function MedicalChatbot() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loadingMessage, setLoadingMessage] = useState(false);
  const chatEndRef = useRef(null);

  // Scroll to bottom when messages change
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loadingMessage]);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMessage = { sender: "user", text: input, ts: new Date().toLocaleTimeString() };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoadingMessage(true);

    try {
  const res = await api.post("/chatbot/ask", { message: input }, { timeout: 30000 });
      const botReply = {
        sender: "bot",
        text: res.data.reply || "⚠️ Could not understand.",
        ts: new Date().toLocaleTimeString(),
      };
      setMessages((prev) => [...prev, botReply]);
      // Save to history (best-effort) — include the last few messages for context
      try {
        const conversationSnapshot = [...messages, userMessage, botReply];
        await fetch("http://localhost:5003/api/history/add", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("token")}` },
          body: JSON.stringify({
            type: "chatbot",
            prediction: botReply.text,
            explanation: "",
            metadata: { conversation: conversationSnapshot },
          }),
        });
        // ignore response
      } catch (err) {
        console.warn("Failed to save chatbot history:", err);
      }
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "❌ Failed to connect.", ts: new Date().toLocaleTimeString() },
      ]);
    } finally {
      setLoadingMessage(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // rich formatting handled by ReactMarkdown

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      // small visual feedback could be added
    } catch (e) {
      console.error("Copy failed", e);
    }
  };

  const downloadJSON = (obj, filename = "message.json") => {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-screen w-full flex flex-col items-center pt-20 bg-gradient-to-br from-sky-50 via-cyan-100 to-teal-100 p-4">
      <div className="w-full px-4 text-center mb-6">
        <h1 className="text-4xl font-bold mb-3 bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-teal-500 drop-shadow-sm">
          💬 HealthAI Medical Chatbot
        </h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Ask the AI assistant for general health information and guidance.
        </p>
      </div>
      <div className="w-full max-w-4xl h-[75vh] flex flex-col bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-gray-200 overflow-hidden">
        <header className="sticky top-0 z-10 px-6 py-4 bg-gradient-to-r from-teal-600 to-sky-600 text-white font-bold text-xl shadow-md flex items-center justify-between">
          <span>💬 HealthAI Chatbot</span>
          <span className="text-sm opacity-80">AI Medical Assistant</span>
        </header>

        <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-gradient-to-b from-white/50 to-white/10">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
              <div className="flex items-end gap-3">
                {msg.sender === "bot" ? (
                  <Bot className="w-7 h-7 text-gray-500" />
                ) : (
                  <User className="w-7 h-7 text-teal-600" />
                )}

                <div
                  className={`relative px-5 py-3 rounded-2xl max-w-[78%] shadow text-sm leading-relaxed break-words transition-all
                    ${msg.sender === "user"
                      ? "bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-br-none animate-slide-in-right"
                      : "bg-white/90 text-gray-800 rounded-bl-none animate-slide-in-left border border-gray-100"
                    }`}
                >
                  {msg.sender === "bot" ? (
                    <div className="prose prose-sm max-w-none text-gray-800">
                      <ReactMarkdown>{msg.text}</ReactMarkdown>
                    </div>
                  ) : (
                    <div className="text-white">{msg.text}</div>
                  )}

                  <div className="flex items-center justify-between gap-2 mt-2">
                    <div className="text-xs text-gray-400">{msg.ts}</div>
                    <div className="flex items-center gap-2">
                      {msg.sender === "bot" && (
                        <>
                          <button onClick={() => copyText(msg.text)} className="text-gray-500 hover:text-gray-700 p-1 rounded">
                            <Copy className="w-4 h-4" />
                          </button>
                          <button onClick={() => downloadJSON({ text: msg.text }, `bot-msg-${idx}.json`)} className="text-gray-500 hover:text-gray-700 p-1 rounded">
                            <Download className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {loadingMessage && (
            <div className="flex justify-start">
              <div className="px-4 py-2 rounded-2xl bg-gray-200 text-gray-600 text-sm shadow animate-pulse">
                Assistant is typing...
              </div>
            </div>
          )}
          <div ref={chatEndRef}></div>
        </div>

        <div className="flex p-4 border-t bg-white/70 backdrop-blur-md sticky bottom-0">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your health question..."
            className="flex-1 p-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-teal-400 resize-none h-14 shadow-sm"
          />
          <button
            onClick={sendMessage}
            disabled={loadingMessage}
            className="ml-3 px-6 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 text-white font-semibold hover:opacity-90 transition shadow-md disabled:opacity-50"
          >
            {loadingMessage ? "..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}
