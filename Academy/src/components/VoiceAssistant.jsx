import React, { useState, useRef, useEffect } from "react";
import "./VoiceAssistant.css";

const VoiceAssistant = () => {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [error, setError] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [messageInput, setMessageInput] = useState("");

  const recognitionRef = useRef(null);
  const synthRef = useRef(null);
  const isProcessingRef = useRef(false);

  /* ================= SPEECH INIT ================= */
  useEffect(() => {
    if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
      const SR =
        window.SpeechRecognition || window.webkitSpeechRecognition;

      recognitionRef.current = new SR();
      recognitionRef.current.lang = "en-US";
      recognitionRef.current.interimResults = false;
      recognitionRef.current.continuous = false;

      recognitionRef.current.onresult = (e) => {
        const text = e.results[0][0].transcript;
        setTranscript(text);
        handleVoiceQuery(text);
      };

      recognitionRef.current.onerror = () => {
        setError("Couldn't hear properly. Try again.");
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        if (!isProcessingRef.current) setIsListening(false);
      };
    }

    synthRef.current = window.speechSynthesis;

    return () => {
      recognitionRef.current?.stop();
      synthRef.current?.cancel();
    };
  }, []);

  useEffect(() => {
    isProcessingRef.current = isProcessing;
  }, [isProcessing]);

  useEffect(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = () =>
        window.speechSynthesis.getVoices();
    }
  }, []);

  /* ================= FALLBACK RESPONSES ================= */
  const generateResponse = (q) => {
    q = q.toLowerCase();
    if (q.includes("hi") || q.includes("hello"))
      return "Hi! I’m Maya from Shuttle Smash Badminton Academy 🏸";
    if (q.includes("fee"))
      return "Fees start from ₹2000 per month.";
    if (q.includes("timing"))
      return "Mon–Fri 6AM–10PM, Sat–Sun limited hours.";
    if (q.includes("trial"))
      return "Yes! Free trial available.";
    if (q.includes("location"))
      return "City Center Sports Complex, Mumbai.";
    return "Ask me about coaching, fees, timings, trials or location 😊";
  };

  /* ================= MAIN QUERY ================= */
  const handleVoiceQuery = async (text) => {
    if (!text || isProcessingRef.current) return;

    isProcessingRef.current = true;
    setIsProcessing(true);
    setError("");

    const userMsg = { type: "user", content: text, time: new Date() };

    let reply = "";
    try {
      try {
        const res = await fetch("http://localhost:5000/api/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text }),
        });
        if (!res.ok) throw new Error();
        const data = await res.json();
        reply = data.reply;
      } catch {
        reply = generateResponse(text);
      }

      setChatHistory((p) => [
        ...p,
        userMsg,
        { type: "ai", content: reply, time: new Date() },
      ]);

      speakText(reply);
    } finally {
      isProcessingRef.current = false;
      setIsProcessing(false);
    }
  };

  /* ================= SPEAK ================= */
  const speakText = (text) => {
    if (!synthRef.current) return;
    recognitionRef.current?.stop();

    synthRef.current.cancel();
    setIsSpeaking(true);

    const u = new SpeechSynthesisUtterance(text);
    const voices = synthRef.current.getVoices();
    const female = voices.find((v) =>
      /female|zira|susan|english/i.test(v.name)
    );
    if (female) u.voice = female;

    u.rate = 0.9;
    u.pitch = 1.1;

    u.onend = () => setIsSpeaking(false);
    synthRef.current.speak(u);
  };

  /* ================= UI HANDLERS ================= */
  const toggleListening = () => {
    if (isListening) recognitionRef.current?.stop();
    else recognitionRef.current?.start();
    setIsListening(!isListening);
  };

  const toggleChat = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      const welcome =
        "Hi! I’m Maya, your virtual assistant for SSBA 👋";
      setChatHistory([{ type: "ai", content: welcome, time: new Date() }]);
      speakText(welcome);
    }
  };

  const stopSpeaking = () => {
    synthRef.current?.cancel();
    setIsSpeaking(false);
  };

  /* ================= RENDER ================= */
  return (
    <>
      {/* Floating Button */}
      <div className={`voice-assistant-button ${isOpen ? "active" : ""}`} onClick={toggleChat}>
        <div className="assistant-avatar">👩‍💼</div>
      </div>

      {/* Main UI */}
      <div className={`voice-assistant-interface ${isOpen ? "open" : ""}`}>
        <div className="assistant-header">
          <h4>Maya</h4>
          <span>
            {isListening
              ? "🎤 Listening..."
              : isSpeaking
              ? "🗣 Speaking..."
              : isProcessing
              ? "💭 Thinking..."
              : "✨ Online"}
          </span>
        </div>

        <div className="assistant-chat-container">
          {chatHistory.map((m, i) => (
            <div key={i} className={`message ${m.type}`}>
              <p>{m.content}</p>
            </div>
          ))}
        </div>

        <div className="assistant-controls">
          <button onClick={toggleListening} disabled={isProcessing}>
            🎤
          </button>
          {isSpeaking && <button onClick={stopSpeaking}>⏹</button>}
        </div>

        <div className="assistant-footer">
          <textarea
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            placeholder="Type a message..."
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleVoiceQuery(messageInput);
                setMessageInput("");
              }
            }}
          />
        </div>
      </div>
    </>
  );
};

export default VoiceAssistant;
