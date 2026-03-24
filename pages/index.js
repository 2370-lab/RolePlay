import { useState, useRef, useEffect } from "react";
import Head from "next/head";

const PRESETS = [
  { character: "Sherlock Holmes", series: "Sherlock Holmes", seriesType: "book series", emoji: "🔍" },
  { character: "Daenerys Targaryen", series: "Game of Thrones", seriesType: "TV series", emoji: "🐉" },
  { character: "Walter White", series: "Breaking Bad", seriesType: "TV series", emoji: "⚗️" },
  { character: "Hermione Granger", series: "Harry Potter", seriesType: "book series", emoji: "📚" },
  { character: "Tony Stark", series: "Marvel Universe", seriesType: "movie series", emoji: "🦾" },
  { character: "Elizabeth Bennet", series: "Pride and Prejudice", seriesType: "novel", emoji: "🪶" },
  { character: "The Joker", series: "The Dark Knight", seriesType: "movie", emoji: "🃏" },
  { character: "Gandalf", series: "The Lord of the Rings", seriesType: "book series", emoji: "🧙" },
];

const seriesTypes = ["movie", "TV series", "book series", "novel", "anime", "video game", "comic", "play"];

export default function Home() {
  const [screen, setScreen] = useState("setup"); // setup | chat
  const [character, setCharacter] = useState("");
  const [series, setSeries] = useState("");
  const [seriesType, setSeriesType] = useState("movie");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const startChat = async (char, ser, type) => {
    const c = char || character.trim();
    const s = ser || series.trim();
    const t = type || seriesType;
    if (!c || !s) return;

    const opener = { role: "user", content: `Hi ${c}.` };
    setMessages([]);
    setScreen("chat");
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ character: c, series: s, seriesType: t, messages: [opener] }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setMessages([opener, { role: "assistant", content: data.reply }]);
    } catch (e) {
      setError(e.message);
      setScreen("setup");
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg = { role: "user", content: input.trim() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ character, series, seriesType, messages: newMessages }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setMessages([...newMessages, { role: "assistant", content: data.reply }]);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const reset = () => {
    setScreen("setup");
    setMessages([]);
    setCharacter("");
    setSeries("");
    setSeriesType("movie");
    setError("");
  };

  const handlePreset = (p) => {
    setCharacter(p.character);
    setSeries(p.series);
    setSeriesType(p.seriesType);
    startChat(p.character, p.series, p.seriesType);
  };

  const initials = character ? character.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() : "?";

  return (
    <>
      <Head>
        <title>CharacterChat — Talk to Fiction</title>
        <meta name="description" content="Chat with any character from movies, books, TV shows" />
      </Head>

      <div style={s.root}>
        {/* Vignette overlay */}
        <div style={s.vignette} />

        {/* Noise texture */}
        <div style={s.noise} />

        {screen === "setup" ? (
          <div style={s.setupPage}>
            {/* Header */}
            <div style={s.header}>
              <div style={s.flame}>✦</div>
              <h1 style={s.title}>CharacterChat</h1>
              <p style={s.subtitle}>Step into the story. Talk to any character from film, literature, or lore.</p>
            </div>

            {/* Custom Input */}
            <div style={s.card}>
              <div style={s.cardLabel}>SUMMON YOUR CHARACTER</div>

              <div style={s.fieldGroup}>
                <label style={s.label}>Character Name</label>
                <input
                  style={s.input}
                  placeholder="e.g. Sherlock Holmes"
                  value={character}
                  onChange={e => setCharacter(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && startChat()}
                />
              </div>

              <div style={s.fieldRow}>
                <div style={{ ...s.fieldGroup, flex: 2 }}>
                  <label style={s.label}>From</label>
                  <input
                    style={s.input}
                    placeholder="e.g. Breaking Bad"
                    value={series}
                    onChange={e => setSeries(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && startChat()}
                  />
                </div>
                <div style={{ ...s.fieldGroup, flex: 1 }}>
                  <label style={s.label}>Type</label>
                  <select
                    style={s.select}
                    value={seriesType}
                    onChange={e => setSeriesType(e.target.value)}
                  >
                    {seriesTypes.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>

              <button
                style={{
                  ...s.summonBtn,
                  ...(!character.trim() || !series.trim() ? s.summonDisabled : {}),
                }}
                onClick={() => startChat()}
                disabled={!character.trim() || !series.trim()}
              >
                ✦ Begin the Conversation
              </button>
            </div>

            {/* Presets */}
            <div style={s.presetsSection}>
              <div style={s.presetsLabel}>— OR CHOOSE A LEGEND —</div>
              <div style={s.presetsGrid}>
                {PRESETS.map((p) => (
                  <button key={p.character} style={s.presetCard} onClick={() => handlePreset(p)}>
                    <span style={s.presetEmoji}>{p.emoji}</span>
                    <div style={s.presetName}>{p.character}</div>
                    <div style={s.presetSeries}>{p.series}</div>
                  </button>
                ))}
              </div>
            </div>

            {error && <div style={s.errorBox}>⚠ {error}</div>}
          </div>
        ) : (
          <div style={s.chatPage}>
            {/* Chat Header */}
            <div style={s.chatHeader}>
              <button style={s.backBtn} onClick={reset}>← Exit</button>
              <div style={s.chatCharInfo}>
                <div style={s.avatar}>{initials}</div>
                <div>
                  <div style={s.chatCharName}>{character}</div>
                  <div style={s.chatCharSeries}>{series} · {seriesType}</div>
                </div>
              </div>
              <div style={s.liveIndicator}>
                <span style={s.liveDot} />
                LIVE
              </div>
            </div>

            {/* Divider */}
            <div style={s.headerDivider} />

            {/* Messages */}
            <div style={s.messagesArea}>
              {messages.map((msg, i) => (
                <div
                  key={i}
                  style={{
                    ...s.messageWrap,
                    justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
                    animationDelay: `${i * 0.05}s`,
                  }}
                >
                  {msg.role === "assistant" && (
                    <div style={s.avatarSmall}>{initials}</div>
                  )}
                  <div style={{
                    ...s.bubble,
                    ...(msg.role === "user" ? s.bubbleUser : s.bubbleChar),
                  }}>
                    {msg.role === "assistant" && (
                      <div style={s.bubbleName}>{character}</div>
                    )}
                    <p style={s.bubbleText}>{msg.content}</p>
                  </div>
                </div>
              ))}

              {loading && (
                <div style={{ ...s.messageWrap, justifyContent: "flex-start" }}>
                  <div style={s.avatarSmall}>{initials}</div>
                  <div style={{ ...s.bubble, ...s.bubbleChar }}>
                    <div style={s.bubbleName}>{character}</div>
                    <div style={s.typingDots}>
                      <span style={{ ...s.dot, animationDelay: "0s" }} />
                      <span style={{ ...s.dot, animationDelay: "0.2s" }} />
                      <span style={{ ...s.dot, animationDelay: "0.4s" }} />
                    </div>
                  </div>
                </div>
              )}

              {error && <div style={s.errorBox}>⚠ {error}</div>}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div style={s.inputArea}>
              <div style={s.inputWrap}>
                <input
                  ref={inputRef}
                  style={s.chatInput}
                  placeholder={`Say something to ${character}...`}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendMessage()}
                  disabled={loading}
                />
                <button
                  style={{
                    ...s.sendBtn,
                    ...(loading || !input.trim() ? s.sendDisabled : {}),
                  }}
                  onClick={sendMessage}
                  disabled={loading || !input.trim()}
                >
                  ➤
                </button>
              </div>
              <div style={s.inputHint}>Press Enter to send · ESC to exit character</div>
            </div>
          </div>
        )}
      </div>

      <style jsx global>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
          40% { transform: translateY(-6px); opacity: 1; }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        @keyframes flicker {
          0%, 89%, 91%, 93%, 100% { opacity: 1; }
          90%, 92% { opacity: 0.6; }
        }
        input::placeholder { color: #3d3347; }
        input:focus, select:focus { outline: none; border-color: #c9a84c !important; }
        button:hover:not(:disabled) { filter: brightness(1.15); }
        .preset-card:hover { transform: translateY(-2px); }
      `}</style>
    </>
  );
}

const s = {
  root: {
    minHeight: "100vh",
    background: "#080608",
    position: "relative",
    overflow: "hidden",
  },
  vignette: {
    position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
    background: "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.7) 100%)",
  },
  noise: {
    position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, opacity: 0.03,
    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
    backgroundRepeat: "repeat", backgroundSize: "128px",
  },

  // SETUP
  setupPage: {
    position: "relative", zIndex: 1,
    maxWidth: 720, margin: "0 auto",
    padding: "60px 24px 80px",
    display: "flex", flexDirection: "column", alignItems: "center", gap: 40,
  },
  header: { textAlign: "center" },
  flame: {
    fontSize: 28, color: "#c9a84c",
    display: "block", marginBottom: 16,
    animation: "flicker 3s infinite",
  },
  title: {
    fontFamily: "'Cinzel', serif",
    fontSize: "clamp(32px, 6vw, 54px)",
    fontWeight: 700, letterSpacing: "0.08em",
    color: "#e8e0d0", marginBottom: 16,
    textShadow: "0 0 40px rgba(201,168,76,0.3)",
  },
  subtitle: {
    color: "#6b5f7a", fontSize: 17,
    fontFamily: "'Crimson Pro', serif",
    fontStyle: "italic", lineHeight: 1.6,
  },

  card: {
    width: "100%",
    background: "#0f0d10",
    border: "1px solid #2a2030",
    borderRadius: 16, padding: "32px",
    display: "flex", flexDirection: "column", gap: 20,
    boxShadow: "0 0 60px rgba(201,168,76,0.05)",
  },
  cardLabel: {
    fontFamily: "'Cinzel', serif",
    fontSize: 11, letterSpacing: "0.25em",
    color: "#c9a84c", marginBottom: 4,
  },
  fieldGroup: { display: "flex", flexDirection: "column", gap: 8 },
  fieldRow: { display: "flex", gap: 12 },
  label: {
    fontSize: 12, letterSpacing: "0.15em",
    color: "#6b5f7a", fontFamily: "'Cinzel', serif",
    textTransform: "uppercase",
  },
  input: {
    background: "#17141a", border: "1px solid #2a2030",
    borderRadius: 8, padding: "12px 16px",
    color: "#e8e0d0", fontSize: 17,
    fontFamily: "'Crimson Pro', serif",
    width: "100%", transition: "border-color 0.2s",
  },
  select: {
    background: "#17141a", border: "1px solid #2a2030",
    borderRadius: 8, padding: "12px 16px",
    color: "#e8e0d0", fontSize: 15,
    fontFamily: "'Crimson Pro', serif",
    width: "100%", cursor: "pointer",
    appearance: "none",
  },
  summonBtn: {
    width: "100%", padding: "15px",
    background: "linear-gradient(135deg, #c9a84c, #e8cc7a)",
    color: "#080608", border: "none", borderRadius: 8,
    fontFamily: "'Cinzel', serif", fontSize: 15,
    fontWeight: 700, letterSpacing: "0.1em",
    cursor: "pointer", transition: "all 0.2s",
    boxShadow: "0 0 30px rgba(201,168,76,0.2)",
  },
  summonDisabled: { opacity: 0.3, cursor: "not-allowed", boxShadow: "none" },

  presetsSection: { width: "100%", display: "flex", flexDirection: "column", gap: 20 },
  presetsLabel: {
    textAlign: "center", fontSize: 11,
    fontFamily: "'Cinzel', serif", letterSpacing: "0.2em",
    color: "#3d3347",
  },
  presetsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
    gap: 12,
  },
  presetCard: {
    background: "#0f0d10", border: "1px solid #2a2030",
    borderRadius: 12, padding: "18px 14px",
    display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
    cursor: "pointer", transition: "all 0.2s",
    textAlign: "center",
  },
  presetEmoji: { fontSize: 26 },
  presetName: {
    fontFamily: "'Cinzel', serif", fontSize: 13,
    color: "#e8e0d0", fontWeight: 600, lineHeight: 1.3,
  },
  presetSeries: { fontSize: 12, color: "#6b5f7a", fontStyle: "italic" },

  errorBox: {
    background: "#2a0f0f", border: "1px solid #5a1f1f",
    borderRadius: 8, padding: "12px 18px",
    color: "#ef4444", fontSize: 14, width: "100%",
  },

  // CHAT
  chatPage: {
    position: "relative", zIndex: 1,
    height: "100vh", display: "flex", flexDirection: "column",
    maxWidth: 780, margin: "0 auto",
  },
  chatHeader: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "20px 24px",
  },
  backBtn: {
    background: "transparent", border: "1px solid #2a2030",
    borderRadius: 8, padding: "8px 16px",
    color: "#6b5f7a", cursor: "pointer",
    fontFamily: "'Cinzel', serif", fontSize: 12,
    letterSpacing: "0.08em", transition: "all 0.2s",
  },
  chatCharInfo: { display: "flex", alignItems: "center", gap: 14 },
  avatar: {
    width: 44, height: 44, borderRadius: "50%",
    background: "linear-gradient(135deg, #c9a84c, #e8cc7a)",
    color: "#080608", display: "flex", alignItems: "center", justifyContent: "center",
    fontFamily: "'Cinzel', serif", fontWeight: 700, fontSize: 16,
    boxShadow: "0 0 20px rgba(201,168,76,0.3)",
  },
  chatCharName: {
    fontFamily: "'Cinzel', serif", fontSize: 16,
    color: "#e8e0d0", fontWeight: 600,
  },
  chatCharSeries: { fontSize: 13, color: "#6b5f7a", fontStyle: "italic" },
  liveIndicator: {
    display: "flex", alignItems: "center", gap: 6,
    fontFamily: "'Cinzel', serif", fontSize: 10,
    letterSpacing: "0.2em", color: "#c9a84c",
  },
  liveDot: {
    width: 6, height: 6, borderRadius: "50%",
    background: "#c9a84c",
    animation: "pulse 2s infinite",
    display: "inline-block",
  },
  headerDivider: {
    height: 1,
    background: "linear-gradient(90deg, transparent, #2a2030 30%, #2a2030 70%, transparent)",
    margin: "0 24px",
  },

  messagesArea: {
    flex: 1, overflowY: "auto",
    padding: "24px", display: "flex",
    flexDirection: "column", gap: 20,
  },
  messageWrap: {
    display: "flex", alignItems: "flex-end", gap: 10,
    animation: "fadeIn 0.3s ease both",
  },
  avatarSmall: {
    width: 32, height: 32, borderRadius: "50%",
    background: "linear-gradient(135deg, #c9a84c, #e8cc7a)",
    color: "#080608", display: "flex", alignItems: "center", justifyContent: "center",
    fontFamily: "'Cinzel', serif", fontWeight: 700, fontSize: 11,
    flexShrink: 0,
  },
  bubble: {
    maxWidth: "72%", borderRadius: 14, padding: "14px 18px",
    lineHeight: 1.7,
  },
  bubbleChar: {
    background: "#0f0d10",
    border: "1px solid #2a2030",
    borderBottomLeftRadius: 4,
  },
  bubbleUser: {
    background: "linear-gradient(135deg, #1a1420, #221830)",
    border: "1px solid #c9a84c30",
    borderBottomRightRadius: 4,
  },
  bubbleName: {
    fontFamily: "'Cinzel', serif", fontSize: 11,
    color: "#c9a84c", letterSpacing: "0.1em",
    marginBottom: 6,
  },
  bubbleText: {
    fontSize: 17, color: "#e8e0d0",
    fontFamily: "'Crimson Pro', serif",
  },
  typingDots: { display: "flex", gap: 5, alignItems: "center", height: 20 },
  dot: {
    width: 6, height: 6, borderRadius: "50%",
    background: "#c9a84c", display: "inline-block",
    animation: "bounce 1.2s infinite",
  },

  inputArea: {
    padding: "16px 24px 24px",
    borderTop: "1px solid #2a2030",
    background: "rgba(8,6,8,0.9)",
    backdropFilter: "blur(10px)",
  },
  inputWrap: { display: "flex", gap: 10, alignItems: "center" },
  chatInput: {
    flex: 1, background: "#0f0d10",
    border: "1px solid #2a2030", borderRadius: 10,
    padding: "13px 18px", color: "#e8e0d0",
    fontSize: 17, fontFamily: "'Crimson Pro', serif",
    transition: "border-color 0.2s",
  },
  sendBtn: {
    width: 46, height: 46, borderRadius: 10,
    background: "linear-gradient(135deg, #c9a84c, #e8cc7a)",
    color: "#080608", border: "none",
    cursor: "pointer", fontSize: 18,
    display: "flex", alignItems: "center", justifyContent: "center",
    flexShrink: 0, transition: "all 0.2s",
    boxShadow: "0 0 20px rgba(201,168,76,0.2)",
  },
  sendDisabled: { opacity: 0.3, cursor: "not-allowed", boxShadow: "none" },
  inputHint: {
    fontSize: 11, color: "#3d3347",
    fontFamily: "'Cinzel', serif", letterSpacing: "0.1em",
    textAlign: "center", marginTop: 10,
  },
};
