import { useState, useEffect } from "react";

// ── Hebrew alphabet ───────────────────────────────────────────────────────────
const HEBREW_LETTERS = [
  { name: "Alef",   char: "א" }, { name: "Bet",    char: "ב" },
  { name: "Gimel",  char: "ג" }, { name: "Dalet",  char: "ד" },
  { name: "Hey",    char: "ה" }, { name: "Vav",    char: "ו" },
  { name: "Zayin",  char: "ז" }, { name: "Chet",   char: "ח" },
  { name: "Tet",    char: "ט" }, { name: "Yod",    char: "י" },
  { name: "Kaf",    char: "כ" }, { name: "Lamed",  char: "ל" },
  { name: "Mem",    char: "מ" }, { name: "Nun",    char: "נ" },
  { name: "Samech", char: "ס" }, { name: "Ayin",   char: "ע" },
  { name: "Pe",     char: "פ" }, { name: "Tzadi",  char: "צ" },
  { name: "Kuf",    char: "ק" }, { name: "Resh",   char: "ר" },
  { name: "Shin",   char: "ש" }, { name: "Tav",    char: "ת" },
];

// ── English question pool ─────────────────────────────────────────────────────
const ENGLISH_POOL = [
  { q: "What animal says 'meow'?",              options: ["Dog","Cat","Bird","Cow"],            answer: "Cat" },
  { q: "Opposite of 'hot'?",                    options: ["Warm","Cold","Wet","Big"],           answer: "Cold" },
  { q: "How many letters in 'APPLE'?",          options: ["3","4","5","6"],                     answer: "5" },
  { q: "What color is grass?",                  options: ["Blue","Red","Green","Yellow"],        answer: "Green" },
  { q: "Where do we sleep at night?",           options: ["Kitchen","Park","Bedroom","Roof"],   answer: "Bedroom" },
  { q: "First letter of the alphabet?",         options: ["B","Z","A","M"],                    answer: "A" },
  { q: "Which animal has a long neck?",         options: ["Dog","Giraffe","Cat","Fish"],        answer: "Giraffe" },
  { q: "We write with a…?",                     options: ["Spoon","Pencil","Shoe","Cup"],       answer: "Pencil" },
  { q: "What is the sun?",                      options: ["A planet","A moon","A star","A cloud"], answer: "A star" },
  { q: "Opposite of 'big'?",                   options: ["Tall","Short","Small","Wide"],       answer: "Small" },
  { q: "How many days in a week?",              options: ["5","6","7","8"],                     answer: "7" },
  { q: "Coldest season?",                       options: ["Spring","Summer","Fall","Winter"],   answer: "Winter" },
  { q: "Opposite of 'fast'?",                  options: ["Quick","Slow","Loud","Heavy"],       answer: "Slow" },
  { q: "Which animal can fly?",                 options: ["Dog","Fish","Bird","Horse"],         answer: "Bird" },
  { q: "What do we drink?",                     options: ["Rocks","Water","Sand","Wood"],       answer: "Water" },
  { q: "Fingers on one hand?",                  options: ["3","4","5","6"],                     answer: "5" },
];

// ── Default programs ──────────────────────────────────────────────────────────
const DEFAULT_PROGRAMS = [
  {
    id: "english", name: "Learn English",  emoji: "📚", enabled: true, custom: false,
    light: "#DBEAFE", dark: "#2563EB",
    desc: "English vocabulary & word recognition",
    detail: "📖 15 vocabulary questions per session",
  },
  {
    id: "hebrew", name: "Hebrew Letters", emoji: "✡️",  enabled: true, custom: false,
    light: "#EDE9FE", dark: "#7C3AED",
    desc: "Recognize Hebrew letters by name",
    detail: "🔊 15 voice-guided questions — the letter name is read aloud, pick the right character",
  },
  {
    id: "math", name: "Math",           emoji: "🔢", enabled: true, custom: false,
    light: "#D1FAE5", dark: "#059669",
    desc: "Multiplication tables (1–10 × 1–10, up to 100)",
    detail: "📐 15 random multiplication questions per session",
  },
];

const CUSTOM_PALETTES = [
  { light: "#FEF3C7", dark: "#D97706" }, { light: "#FCE7F3", dark: "#DB2777" },
  { light: "#FFEDD5", dark: "#EA580C" }, { light: "#F0FDF4", dark: "#16A34A" },
  { light: "#EFF6FF", dark: "#1D4ED8" }, { light: "#FDF4FF", dark: "#9333EA" },
];

const AVATARS  = ["🦁","🐯","🐻","🦊","🐨","🦄","🐸","🐧","🐺","🦋"];
const KID_COLS = ["#FF6B6B","#4ECDC4","#45B7D1","#96CEB4","#DDA0DD","#F4A261","#6A4C93","#1982C4","#8AC926","#FF595E"];

let _uid = 1;
const rnd = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// ── Question generators ───────────────────────────────────────────────────────

const genMathQuestions = (n = 15) =>
  Array.from({ length: n }, () => {
    const a = rnd(1, 10), b = rnd(1, 10), ans = a * b;
    const wrongs = new Set();
    const candidates = () => [ans - b, ans + b, ans - a, ans + a, ans + rnd(2, 15), Math.max(1, ans - rnd(2, 15))];
    while (wrongs.size < 3) {
      const pool = candidates();
      const w = pool[rnd(0, pool.length - 1)];
      if (w !== ans && w > 0 && !wrongs.has(w)) wrongs.add(w);
    }
    return {
      type: "math",
      q: `${a} × ${b}`,
      options: [ans, ...wrongs].sort(() => Math.random() - 0.5).map(String),
      answer: String(ans),
    };
  });

const genHebrewQuestions = (n = 15) =>
  Array.from({ length: n }, () => {
    const ci = rnd(0, HEBREW_LETTERS.length - 1);
    const correct = HEBREW_LETTERS[ci];
    const used = new Set([ci]);
    const wrongs = [];
    while (wrongs.length < 3) {
      const idx = rnd(0, HEBREW_LETTERS.length - 1);
      if (!used.has(idx)) { used.add(idx); wrongs.push(HEBREW_LETTERS[idx]); }
    }
    return {
      type: "hebrew",
      letterName: correct.name,
      options: [correct, ...wrongs].sort(() => Math.random() - 0.5).map(l => l.char),
      answer: correct.char,
    };
  });

const genEnglishQuestions = (n = 15) =>
  [...ENGLISH_POOL].sort(() => Math.random() - 0.5).slice(0, Math.min(n, ENGLISH_POOL.length)).map(q => ({ type: "english", ...q }));

const generateQuestions = (programId, n = 15) => {
  if (programId === "math")    return genMathQuestions(n);
  if (programId === "hebrew")  return genHebrewQuestions(n);
  if (programId === "english") return genEnglishQuestions(n);
  return Array.from({ length: n }, (_, i) => ({ type: "custom", q: `Question ${i + 1}`, options: ["A","B","C","D"], answer: "A" }));
};

// ── Speech helper ─────────────────────────────────────────────────────────────
const speak = (text) => {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  u.rate = 0.8;
  u.pitch = 1.1;
  window.speechSynthesis.speak(u);
};

// ══════════════════════════════════════════════════════════════════════════════
// QuizModal — 15-question session with auto-advance and Hebrew voice
// ══════════════════════════════════════════════════════════════════════════════
function QuizModal({ session, programs, onComplete }) {
  const [idx,      setIdx]      = useState(0);
  const [chosen,   setChosen]   = useState(null);
  const [answers,  setAnswers]  = useState([]);
  const [phase,    setPhase]    = useState("quiz"); // "quiz" | "done"

  const prog    = programs.find(p => p.id === session.task.programId) || DEFAULT_PROGRAMS[0];
  const q       = session.questions[idx];
  const total   = session.questions.length;

  // Cancel speech on unmount
  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  // Auto-speak Hebrew letter name whenever question changes
  useEffect(() => {
    if (phase !== "quiz" || q?.type !== "hebrew") return;
    const t = setTimeout(() => speak(q.letterName), 350);
    return () => clearTimeout(t);
  }, [idx, phase]);

  // Auto-advance 1.6s after answering
  useEffect(() => {
    if (chosen === null) return;
    const t = setTimeout(() => {
      if (idx < total - 1) {
        setIdx(i => i + 1);
        setChosen(null);
      } else {
        setPhase("done");
      }
    }, 1600);
    return () => clearTimeout(t);
  }, [chosen]);

  const handleChoose = (opt) => {
    if (chosen !== null) return;
    setChosen(opt);
    setAnswers(prev => [...prev, { chosen: opt, answer: q.answer, correct: opt === q.answer }]);
  };

  const score  = answers.filter(a => a.correct).length;
  const pct    = phase === "done" ? Math.round((score / total) * 100) : 0;
  const trophy = pct >= 90 ? "🏆" : pct >= 70 ? "🌟" : pct >= 50 ? "👏" : "💪";
  const medal  = pct >= 90 ? "Amazing!" : pct >= 70 ? "Great job!" : pct >= 50 ? "Good effort!" : "Keep practicing!";

  const optionStyle = (opt) => {
    if (!chosen) return { bg: "#F9FAFB", border: "#E5E7EB", color: "#1F2937" };
    if (opt === q.answer)               return { bg: "#D1FAE5", border: "#059669", color: "#065F46" };
    if (opt === chosen && opt !== q.answer) return { bg: "#FEE2E2", border: "#DC2626", color: "#991B1B" };
    return { bg: "#F9FAFB", border: "#E5E7EB", color: "#9CA3AF" };
  };

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.6)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, padding:16 }}>
      <div style={{ background:"white", borderRadius:24, padding:28, maxWidth:500, width:"100%", boxShadow:"0 24px 64px rgba(0,0,0,0.3)" }}>

        {phase === "quiz" ? (<>
          {/* ── Progress bar ── */}
          <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:22 }}>
            <span style={{ fontSize:26 }}>{prog.emoji}</span>
            <div style={{ flex:1 }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                <span style={{ fontWeight:700, color: prog.dark, fontSize:14 }}>{prog.name}</span>
                <span style={{ fontSize:13, color:"#9CA3AF" }}>{idx + 1} / {total}</span>
              </div>
              <div style={{ background:"#F3F4F6", borderRadius:10, height:8 }}>
                <div style={{ background: prog.dark, borderRadius:10, height:8, width:`${((idx + 1) / total) * 100}%`, transition:"width 0.3s" }} />
              </div>
            </div>
          </div>

          {/* ── Hebrew question ── */}
          {q.type === "hebrew" && (<>
            <p style={{ textAlign:"center", color:"#374151", fontSize:15, margin:"0 0 14px" }}>
              Listen and tap the correct letter:
            </p>
            <div style={{ textAlign:"center", marginBottom:20 }}>
              <button onClick={() => speak(q.letterName)} style={{
                background: prog.light, border:`2px solid ${prog.dark}`, borderRadius:16,
                padding:"12px 28px", cursor:"pointer", display:"inline-flex",
                alignItems:"center", gap:10, color: prog.dark, fontWeight:800, fontSize:18,
              }}>
                🔊 {q.letterName}
              </button>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:10 }}>
              {q.options.map(opt => {
                const s = optionStyle(opt);
                return (
                  <button key={opt} onClick={() => handleChoose(opt)} style={{
                    background: s.bg, border:`3px solid ${s.border}`, color: s.color,
                    borderRadius:16, padding:"22px 8px", cursor: chosen ? "default" : "pointer",
                    fontSize:52, fontWeight:700, lineHeight:1, fontFamily:"serif",
                    direction:"rtl", transition:"all 0.12s",
                  }}>
                    {opt}
                    {chosen && opt === q.answer  && <div style={{ fontSize:13, marginTop:6, fontFamily:"system-ui" }}>✓</div>}
                    {chosen && opt === chosen && opt !== q.answer && <div style={{ fontSize:13, marginTop:6, fontFamily:"system-ui" }}>✗</div>}
                  </button>
                );
              })}
            </div>
          </>)}

          {/* ── Math / English question ── */}
          {(q.type === "math" || q.type === "english" || q.type === "custom") && (<>
            <div style={{
              background:"#F9FAFB", borderRadius:16, padding:"20px 24px",
              fontSize: q.type === "math" ? 30 : 17, fontWeight:700, color:"#1F2937",
              textAlign:"center", marginBottom:20, lineHeight:1.5,
            }}>
              {q.type === "math" ? `${q.q} = ?` : q.q}
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:10 }}>
              {q.options.map(opt => {
                const s = optionStyle(opt);
                return (
                  <button key={opt} onClick={() => handleChoose(opt)} style={{
                    background: s.bg, border:`2px solid ${s.border}`, color: s.color,
                    borderRadius:12, padding:"14px 8px", cursor: chosen ? "default" : "pointer",
                    fontWeight:700, fontSize: q.type === "math" ? 22 : 16, transition:"all 0.12s",
                  }}>
                    {opt}
                    {chosen && opt === q.answer && " ✓"}
                    {chosen && opt === chosen && opt !== q.answer && " ✗"}
                  </button>
                );
              })}
            </div>
          </>)}

          {/* Feedback text */}
          {chosen && (
            <p style={{ textAlign:"center", fontWeight:700, fontSize:15, margin:"8px 0 0",
              color: chosen === q.answer ? "#059669" : "#DC2626" }}>
              {chosen === q.answer
                ? "🌟 Correct!"
                : `Correct answer: ${q.type === "hebrew" ? HEBREW_LETTERS.find(l => l.char === q.answer)?.name : q.answer}`
              }
            </p>
          )}

        </>) : (<>
          {/* ── Results screen ── */}
          <div style={{ textAlign:"center", padding:"8px 0" }}>
            <div style={{ fontSize:68, marginBottom:12 }}>{trophy}</div>
            <h2 style={{ fontSize:26, fontWeight:800, color:"#111827", margin:"0 0 6px" }}>{medal}</h2>
            <p style={{ color:"#6B7280", fontSize:15, marginBottom:20 }}>
              You got <strong>{score}</strong> out of <strong>{total}</strong> correct
            </p>
            <div style={{
              background: pct >= 70 ? "#D1FAE5" : "#FEF3C7",
              color:      pct >= 70 ? "#065F46"  : "#92400E",
              borderRadius:18, padding:"18px 40px", display:"inline-block",
              fontWeight:800, fontSize:32, marginBottom:24,
            }}>
              {pct}%
            </div>
            <div style={{ fontSize:24, marginBottom:24 }}>
              {"⭐".repeat(pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 50 ? 1 : 0)}
              {"☆".repeat(pct >= 90 ? 0 : pct >= 70 ? 1 : pct >= 50 ? 2 : 3)}
            </div>
            <button onClick={() => onComplete(score, total)} style={{
              background:"#4F46E5", color:"white", border:"none", borderRadius:14,
              padding:"14px 44px", cursor:"pointer", fontWeight:800, fontSize:17,
            }}>
              🎯 Finish
            </button>
          </div>
        </>)}

      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// Main App
// ══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [mode,        setMode]        = useState("parent");
  const [tab,         setTab]         = useState("settings");
  const [programs,    setPrograms]    = useState(DEFAULT_PROGRAMS);
  const [kids,        setKids]        = useState([]);
  const [tasks,       setTasks]       = useState([]);
  const [newName,     setNewName]     = useState("");
  const [kidId,       setKidId]       = useState(null);
  const [session,     setSession]     = useState(null);
  const [showAddProg, setShowAddProg] = useState(false);
  const [newProgName, setNewProgName] = useState("");
  const [newProgEmoji,setNewProgEmoji]= useState("🎯");

  const kid             = kids.find(k => k.id === kidId);
  const enabledPrograms = programs.filter(p => p.enabled);
  const prog            = (id) => programs.find(p => p.id === id);

  // ── Parent actions ──────────────────────────────────────────────────────────
  const addKid = () => {
    const name = newName.trim();
    if (!name) return;
    const idx = kids.length % AVATARS.length;
    setKids(p => [...p, { id: _uid++, name, programs: [], avatar: AVATARS[idx], color: KID_COLS[idx] }]);
    setNewName("");
  };

  const toggleKidProg = (kId, pId) =>
    setKids(p => p.map(k => k.id !== kId ? k : {
      ...k, programs: k.programs.includes(pId) ? k.programs.filter(x => x !== pId) : [...k.programs, pId],
    }));

  const assignTask = (kId, pId) => {
    const questions = generateQuestions(pId, 15);
    setTasks(p => [...p, { id: _uid++, kidId: kId, programId: pId, status: "pending", score: null, correct: null, total: 15, at: null, questions }]);
  };

  const removeKid = (kId) => {
    setKids(p => p.filter(k => k.id !== kId));
    setTasks(p => p.filter(t => t.kidId !== kId));
    if (kidId === kId) setKidId(null);
  };

  const toggleProgram = (pId) =>
    setPrograms(p => p.map(prog => prog.id !== pId ? prog : { ...prog, enabled: !prog.enabled }));

  const addProgram = () => {
    const name = newProgName.trim();
    if (!name) return;
    const palette = CUSTOM_PALETTES[programs.filter(p => p.custom).length % CUSTOM_PALETTES.length];
    setPrograms(p => [...p, {
      id: `custom_${_uid++}`, name, emoji: newProgEmoji || "🎯", enabled: true, custom: true,
      desc: "Custom program", detail: "Custom questions", ...palette,
    }]);
    setNewProgName(""); setNewProgEmoji("🎯"); setShowAddProg(false);
  };

  const removeProgram = (pId) => {
    setPrograms(p => p.filter(prog => prog.id !== pId));
    setKids(p => p.map(k => ({ ...k, programs: k.programs.filter(id => id !== pId) })));
  };

  // ── Kid completes session ───────────────────────────────────────────────────
  const handleComplete = (correct, total) => {
    const pct = Math.round((correct / total) * 100);
    setTasks(p => p.map(t => t.id !== session.task.id ? t : {
      ...t, status: "completed", score: pct, correct, total, at: new Date().toLocaleTimeString(),
    }));
    setSession(null);
  };

  // ── Report stats ────────────────────────────────────────────────────────────
  const stats = kids.map(k => {
    const kt   = tasks.filter(t => t.kidId === k.id);
    const comp = kt.filter(t => t.status === "completed");
    const avg  = comp.length ? Math.round(comp.reduce((s, t) => s + t.score, 0) / comp.length) : null;
    return { kid: k, total: kt.length, done: comp.length, avg };
  });

  // ════════════════════════════════════════════════════════════════════════════
  // KIDS MODE — kid selector
  // ════════════════════════════════════════════════════════════════════════════
  if (mode === "kids" && !kidId) {
    return (
      <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#667eea,#764ba2)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:24 }}>
        <div style={{ textAlign:"center", marginBottom:32 }}>
          <div style={{ fontSize:56 }}>⭐</div>
          <h1 style={{ color:"white", fontSize:36, fontWeight:800, margin:"8px 0 4px" }}>Hello!</h1>
          <p style={{ color:"rgba(255,255,255,0.85)", fontSize:18 }}>Who are you today?</p>
        </div>
        {kids.length === 0 && <p style={{ color:"rgba(255,255,255,0.7)", fontSize:16 }}>No kids set up yet — ask a parent!</p>}
        <div style={{ display:"flex", flexWrap:"wrap", gap:20, justifyContent:"center", maxWidth:640 }}>
          {kids.map(k => {
            const tc = tasks.filter(t => t.kidId === k.id && t.status === "pending").length;
            return (
              <button key={k.id} onClick={() => setKidId(k.id)}
                onMouseOver={e => e.currentTarget.style.transform = "scale(1.06)"}
                onMouseOut={e  => e.currentTarget.style.transform = "scale(1)"}
                style={{ background:k.color, border:"none", borderRadius:22, padding:"28px 36px", cursor:"pointer", display:"flex", flexDirection:"column", alignItems:"center", gap:10, boxShadow:"0 8px 32px rgba(0,0,0,0.25)", transition:"transform 0.15s", minWidth:150 }}>
                <span style={{ fontSize:52 }}>{k.avatar}</span>
                <span style={{ color:"white", fontWeight:800, fontSize:22 }}>{k.name}</span>
                <span style={{ background:"rgba(255,255,255,0.3)", borderRadius:20, padding:"3px 12px", color:"white", fontSize:13, fontWeight:600 }}>
                  {tc} task{tc !== 1 ? "s" : ""}
                </span>
              </button>
            );
          })}
        </div>
        <button onClick={() => setMode("parent")} style={{ marginTop:48, background:"rgba(255,255,255,0.18)", border:"2px solid rgba(255,255,255,0.45)", color:"white", borderRadius:12, padding:"11px 26px", cursor:"pointer", fontSize:14, fontWeight:600 }}>
          👨‍👩‍👧 Parent Mode
        </button>
      </div>
    );
  }

  // ════════════════════════════════════════════════════════════════════════════
  // KIDS MODE — dashboard
  // ════════════════════════════════════════════════════════════════════════════
  if (mode === "kids" && kid) {
    const pending = tasks.filter(t => t.kidId === kidId && t.status === "pending");
    const done    = tasks.filter(t => t.kidId === kidId && t.status === "completed");
    return (
      <div style={{ minHeight:"100vh", background:"#F0F4FF" }}>
        <div style={{ background:kid.color, padding:"20px 24px", display:"flex", alignItems:"center", gap:16, boxShadow:"0 4px 16px rgba(0,0,0,0.18)" }}>
          <span style={{ fontSize:40 }}>{kid.avatar}</span>
          <div style={{ flex:1 }}>
            <h1 style={{ color:"white", fontWeight:800, fontSize:24, margin:0 }}>{kid.name}'s Tasks</h1>
            <p style={{ color:"rgba(255,255,255,0.85)", margin:"2px 0 0", fontSize:14 }}>{done.length} done · {pending.length} to go</p>
          </div>
          <button onClick={() => setKidId(null)} style={{ background:"rgba(255,255,255,0.25)", border:"none", borderRadius:10, color:"white", padding:"8px 16px", cursor:"pointer", fontSize:14, fontWeight:600 }}>← Back</button>
        </div>

        <div style={{ padding:24, maxWidth:680, margin:"0 auto" }}>
          {pending.length > 0 && (<>
            <h2 style={{ fontSize:17, fontWeight:700, color:"#1E293B", marginBottom:12 }}>📋 My Tasks ({pending.length})</h2>
            <div style={{ display:"flex", flexDirection:"column", gap:12, marginBottom:28 }}>
              {pending.map(t => {
                const p = prog(t.programId);
                if (!p) return null;
                return (
                  <div key={t.id} style={{ background:"white", borderRadius:16, padding:"16px 20px", display:"flex", alignItems:"center", gap:16, boxShadow:"0 2px 8px rgba(0,0,0,0.08)", border:`2px solid ${p.light}` }}>
                    <span style={{ fontSize:34, background:p.light, borderRadius:12, padding:"8px 10px" }}>{p.emoji}</span>
                    <div style={{ flex:1 }}>
                      <div style={{ fontWeight:700, color:"#111827", fontSize:15 }}>{p.name}</div>
                      <div style={{ fontSize:13, color:"#6B7280" }}>
                        15 questions{p.id === "hebrew" ? " · 🔊 voice-guided" : ""}
                      </div>
                    </div>
                    <button onClick={() => setSession({ task: t, questions: t.questions })} style={{ background:p.dark, color:"white", border:"none", borderRadius:12, padding:"11px 22px", cursor:"pointer", fontWeight:700, fontSize:14 }}>
                      Start ▶
                    </button>
                  </div>
                );
              })}
            </div>
          </>)}

          {done.length > 0 && (<>
            <h2 style={{ fontSize:17, fontWeight:700, color:"#1E293B", marginBottom:12 }}>✅ Completed ({done.length})</h2>
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              {done.map(t => {
                const p = prog(t.programId);
                if (!p) return null;
                return (
                  <div key={t.id} style={{ background:"white", borderRadius:12, padding:"12px 16px", display:"flex", alignItems:"center", gap:12, border:"1px solid #E5E7EB" }}>
                    <span style={{ fontSize:24 }}>{p.emoji}</span>
                    <div style={{ flex:1 }}>
                      <div style={{ fontWeight:600, color:"#374151", fontSize:14 }}>{p.name}</div>
                      <div style={{ fontSize:12, color:"#9CA3AF" }}>{t.at} · {t.correct}/{t.total} correct</div>
                    </div>
                    <div style={{ background:t.score >= 70 ? "#D1FAE5" : "#FEF3C7", color:t.score >= 70 ? "#065F46" : "#92400E", borderRadius:8, padding:"5px 12px", fontWeight:700, fontSize:14 }}>
                      {t.score}%
                    </div>
                  </div>
                );
              })}
            </div>
          </>)}

          {pending.length === 0 && done.length === 0 && (
            <div style={{ textAlign:"center", padding:"64px 0", color:"#9CA3AF" }}>
              <div style={{ fontSize:56 }}>🎯</div>
              <p style={{ fontSize:16, marginTop:12 }}>No tasks yet! Ask your parent to assign some.</p>
            </div>
          )}
          {pending.length === 0 && done.length > 0 && (
            <div style={{ textAlign:"center", padding:"28px", background:"#F0FDF4", borderRadius:18, marginTop:16, border:"2px solid #6EE7B7" }}>
              <div style={{ fontSize:48 }}>🎉</div>
              <p style={{ fontWeight:800, color:"#065F46", fontSize:20, margin:"8px 0 4px" }}>All done! Great job!</p>
            </div>
          )}
        </div>

        {session && <QuizModal session={session} programs={programs} onComplete={handleComplete} />}
      </div>
    );
  }

  // ════════════════════════════════════════════════════════════════════════════
  // PARENT MODE
  // ════════════════════════════════════════════════════════════════════════════
  return (
    <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column", background:"#F8FAFF", fontFamily:"system-ui,sans-serif" }}>
      {/* Top bar */}
      <div style={{ background:"#4F46E5", padding:"16px 24px", display:"flex", alignItems:"center", gap:16 }}>
        <span style={{ fontSize:26 }}>🏠</span>
        <h1 style={{ color:"white", fontWeight:800, fontSize:20, margin:0, flex:1 }}>Kids Monitor</h1>
        <button onClick={() => { setMode("kids"); setKidId(null); }} style={{ background:"#FCD34D", color:"#1F2937", border:"none", borderRadius:12, padding:"9px 20px", cursor:"pointer", fontWeight:800, fontSize:14 }}>
          👦 Kid Mode
        </button>
      </div>

      <div style={{ display:"flex", flex:1 }}>
        {/* Sidebar */}
        <div style={{ width:210, background:"white", borderRight:"1px solid #E5E7EB", padding:"20px 12px" }}>
          {[["settings","⚙️","Settings"],["programs","🎓","Programs"],["reports","📊","Reports"]].map(([t, icon, label]) => (
            <button key={t} onClick={() => setTab(t)} style={{
              display:"flex", alignItems:"center", gap:10, width:"100%", textAlign:"left",
              padding:"11px 14px", background: tab === t ? "#EEF2FF" : "transparent",
              color: tab === t ? "#4F46E5" : "#374151", border:"none", borderRadius:10,
              cursor:"pointer", fontWeight: tab === t ? 700 : 400, fontSize:15, marginBottom:4,
            }}>
              <span>{icon}</span> {label}
            </button>
          ))}
        </div>

        {/* ── Content ─────────────────────────────────────────────────────────── */}
        <div style={{ flex:1, padding:28, overflowY:"auto" }}>

          {/* ════ SETTINGS ════ */}
          {tab === "settings" && (
            <div style={{ maxWidth:720 }}>
              <h2 style={{ fontSize:22, fontWeight:800, color:"#111827", marginBottom:24 }}>⚙️ Settings</h2>

              {/* Add kid */}
              <div style={{ background:"white", borderRadius:18, padding:22, marginBottom:24, border:"1px solid #E5E7EB" }}>
                <h3 style={{ fontSize:15, fontWeight:700, margin:"0 0 14px" }}>Add a Child</h3>
                <div style={{ display:"flex", gap:10 }}>
                  <input value={newName} onChange={e => setNewName(e.target.value)} onKeyDown={e => e.key === "Enter" && addKid()}
                    placeholder="Child's name…"
                    style={{ flex:1, border:"2px solid #E5E7EB", borderRadius:12, padding:"11px 16px", fontSize:15, outline:"none" }} />
                  <button onClick={addKid} style={{ background:"#4F46E5", color:"white", border:"none", borderRadius:12, padding:"11px 22px", cursor:"pointer", fontWeight:800, fontSize:15 }}>+ Add</button>
                </div>
              </div>

              {kids.length === 0 && (
                <div style={{ textAlign:"center", padding:"56px", color:"#9CA3AF" }}>
                  <div style={{ fontSize:48 }}>👶</div>
                  <p>Add your first child to get started!</p>
                </div>
              )}

              {kids.map(k => {
                const kidTasks  = tasks.filter(t => t.kidId === k.id);
                const doneCount = kidTasks.filter(t => t.status === "completed").length;
                return (
                  <div key={k.id} style={{ background:"white", borderRadius:18, padding:22, marginBottom:18, border:"1px solid #E5E7EB", boxShadow:"0 1px 6px rgba(0,0,0,0.06)" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:18 }}>
                      <div style={{ background:k.color, width:48, height:48, borderRadius:14, display:"flex", alignItems:"center", justifyContent:"center", fontSize:24, flexShrink:0 }}>{k.avatar}</div>
                      <div style={{ flex:1 }}>
                        <div style={{ fontWeight:800, fontSize:18, color:"#111827" }}>{k.name}</div>
                        <div style={{ fontSize:12, color:"#6B7280" }}>{doneCount}/{kidTasks.length} tasks completed</div>
                      </div>
                      <button onClick={() => removeKid(k.id)} style={{ background:"#FEE2E2", color:"#DC2626", border:"none", borderRadius:8, padding:"6px 14px", cursor:"pointer", fontSize:12, fontWeight:700 }}>Remove</button>
                    </div>

                    {/* Program toggles */}
                    <div style={{ marginBottom:16 }}>
                      <p style={{ fontSize:12, color:"#9CA3AF", fontWeight:700, margin:"0 0 8px", textTransform:"uppercase", letterSpacing:0.5 }}>Assigned Programs</p>
                      {enabledPrograms.length === 0
                        ? <p style={{ fontSize:13, color:"#9CA3AF" }}>No programs enabled — go to the Programs tab.</p>
                        : (
                          <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                            {enabledPrograms.map(p => {
                              const on = k.programs.includes(p.id);
                              return (
                                <button key={p.id} onClick={() => toggleKidProg(k.id, p.id)} style={{
                                  background: on ? p.dark : "#F3F4F6", color: on ? "white" : "#9CA3AF",
                                  border:`2px solid ${on ? p.dark : "#E5E7EB"}`, borderRadius:20,
                                  padding:"7px 16px", cursor:"pointer", fontWeight:700, fontSize:13, display:"flex", alignItems:"center", gap:6,
                                }}>
                                  {p.emoji} {p.name} {on ? "✓" : ""}
                                </button>
                              );
                            })}
                          </div>
                        )
                      }
                    </div>

                    {/* Assign task buttons */}
                    {k.programs.length > 0 && (
                      <div style={{ borderTop:"1px solid #F3F4F6", paddingTop:16 }}>
                        <p style={{ fontSize:12, color:"#9CA3AF", fontWeight:700, margin:"0 0 8px", textTransform:"uppercase", letterSpacing:0.5 }}>Assign Task (15 questions)</p>
                        <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                          {k.programs.map(pId => {
                            const p = prog(pId);
                            if (!p) return null;
                            const pendCount = tasks.filter(t => t.kidId === k.id && t.programId === pId && t.status === "pending").length;
                            return (
                              <button key={pId} onClick={() => assignTask(k.id, pId)} style={{
                                background:"white", color:p.dark, border:`2px solid ${p.dark}`,
                                borderRadius:10, padding:"8px 16px", cursor:"pointer",
                                fontWeight:700, fontSize:13, display:"flex", alignItems:"center", gap:7,
                              }}>
                                + {p.emoji} Task
                                {pendCount > 0 && <span style={{ background:p.light, color:p.dark, borderRadius:10, padding:"2px 8px", fontSize:11, fontWeight:800 }}>{pendCount} pending</span>}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* ════ PROGRAMS ════ */}
          {tab === "programs" && (
            <div style={{ maxWidth:720 }}>
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:24 }}>
                <h2 style={{ fontSize:22, fontWeight:800, color:"#111827", margin:0 }}>🎓 Programs</h2>
                <button onClick={() => setShowAddProg(f => !f)} style={{ background:"#4F46E5", color:"white", border:"none", borderRadius:12, padding:"9px 20px", cursor:"pointer", fontWeight:700, fontSize:14 }}>
                  + Add Program
                </button>
              </div>

              {/* Add program form */}
              {showAddProg && (
                <div style={{ background:"white", borderRadius:18, padding:22, marginBottom:24, border:"2px solid #4F46E5" }}>
                  <h3 style={{ margin:"0 0 16px", fontSize:15, fontWeight:700 }}>New Custom Program</h3>
                  <div style={{ display:"flex", gap:10, marginBottom:12 }}>
                    <input value={newProgEmoji} onChange={e => setNewProgEmoji(e.target.value)}
                      placeholder="😀" style={{ width:64, border:"2px solid #E5E7EB", borderRadius:10, padding:"10px", fontSize:24, textAlign:"center", outline:"none" }} />
                    <input value={newProgName} onChange={e => setNewProgName(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && addProgram()}
                      placeholder="Program name…"
                      style={{ flex:1, border:"2px solid #E5E7EB", borderRadius:10, padding:"10px 14px", fontSize:15, outline:"none" }} />
                  </div>
                  <div style={{ display:"flex", gap:10 }}>
                    <button onClick={() => setShowAddProg(false)} style={{ flex:1, background:"#F3F4F6", border:"none", borderRadius:10, padding:"10px", cursor:"pointer", fontWeight:600 }}>Cancel</button>
                    <button onClick={addProgram} style={{ flex:2, background:"#4F46E5", color:"white", border:"none", borderRadius:10, padding:"10px", cursor:"pointer", fontWeight:700 }}>Add Program</button>
                  </div>
                </div>
              )}

              {/* Program cards */}
              <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
                {programs.map(p => (
                  <div key={p.id} style={{
                    background:"white", borderRadius:18, padding:20,
                    border:`2px solid ${p.enabled ? p.light : "#E5E7EB"}`,
                    boxShadow:"0 1px 4px rgba(0,0,0,0.06)", opacity: p.enabled ? 1 : 0.6, transition:"opacity 0.2s",
                  }}>
                    <div style={{ display:"flex", alignItems:"center", gap:16 }}>
                      <div style={{ background: p.enabled ? p.light : "#F3F4F6", width:58, height:58, borderRadius:16, display:"flex", alignItems:"center", justifyContent:"center", fontSize:28, flexShrink:0 }}>
                        {p.emoji}
                      </div>
                      <div style={{ flex:1 }}>
                        <div style={{ fontWeight:800, fontSize:17, color:"#111827", marginBottom:2 }}>{p.name}</div>
                        <div style={{ fontSize:13, color:"#6B7280", marginBottom:4 }}>{p.desc}</div>
                        <div style={{ fontSize:12, color: p.dark, fontWeight:600 }}>{p.detail}</div>
                      </div>
                      <div style={{ display:"flex", alignItems:"center", gap:10, flexShrink:0 }}>
                        {p.custom && (
                          <button onClick={() => removeProgram(p.id)} style={{ background:"#FEE2E2", color:"#DC2626", border:"none", borderRadius:8, padding:"6px 12px", cursor:"pointer", fontSize:12, fontWeight:700 }}>Remove</button>
                        )}
                        {/* Toggle switch */}
                        <div onClick={() => toggleProgram(p.id)} style={{
                          width:54, height:28, borderRadius:14, background: p.enabled ? p.dark : "#D1D5DB",
                          cursor:"pointer", position:"relative", transition:"background 0.2s", flexShrink:0,
                        }}>
                          <div style={{
                            position:"absolute", top:3, left: p.enabled ? 28 : 3,
                            width:22, height:22, borderRadius:11, background:"white",
                            boxShadow:"0 1px 4px rgba(0,0,0,0.2)", transition:"left 0.2s",
                          }} />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ════ REPORTS ════ */}
          {tab === "reports" && (
            <div style={{ maxWidth:860 }}>
              <h2 style={{ fontSize:22, fontWeight:800, color:"#111827", marginBottom:24 }}>📊 Reports</h2>
              {stats.length === 0 ? (
                <div style={{ textAlign:"center", padding:"56px", color:"#9CA3AF" }}>
                  <div style={{ fontSize:48 }}>📊</div>
                  <p>Add kids and assign tasks to see reports here.</p>
                </div>
              ) : (<>
                {/* Kid stat cards */}
                <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))", gap:16, marginBottom:28 }}>
                  {stats.map(({ kid: k, total, done: d, avg }) => {
                    const stars = avg != null ? (avg >= 90 ? 3 : avg >= 70 ? 2 : avg >= 50 ? 1 : 0) : 0;
                    return (
                      <div key={k.id} style={{ background:"white", borderRadius:18, padding:22, border:"1px solid #E5E7EB", boxShadow:"0 1px 4px rgba(0,0,0,0.06)" }}>
                        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:16 }}>
                          <div style={{ background:k.color, width:42, height:42, borderRadius:12, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>{k.avatar}</div>
                          <div style={{ fontWeight:800, color:"#111827", fontSize:16 }}>{k.name}</div>
                        </div>
                        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:12 }}>
                          {[["Completed",d],["Pending",total-d],["Avg Score",avg!=null?avg+"%":"—"],["Total",total]].map(([label,val]) => (
                            <div key={label} style={{ background:"#F9FAFB", borderRadius:10, padding:"8px 10px", textAlign:"center" }}>
                              <div style={{ fontWeight:800, fontSize:18, color:"#111827" }}>{val}</div>
                              <div style={{ fontSize:11, color:"#9CA3AF" }}>{label}</div>
                            </div>
                          ))}
                        </div>
                        <div style={{ textAlign:"center", fontSize:20 }}>{"⭐".repeat(stars)}{"☆".repeat(3-stars)}</div>
                      </div>
                    );
                  })}
                </div>

                {/* Task log */}
                {tasks.length > 0 && (
                  <div style={{ background:"white", borderRadius:18, padding:22, border:"1px solid #E5E7EB" }}>
                    <h3 style={{ fontSize:16, fontWeight:700, color:"#374151", margin:"0 0 16px" }}>Task Log</h3>
                    <table style={{ width:"100%", borderCollapse:"collapse" }}>
                      <thead>
                        <tr>{["Child","Program","Score","Result","Time"].map(h => (
                          <th key={h} style={{ textAlign:"left", padding:"8px 12px", fontSize:11, color:"#9CA3AF", fontWeight:700, borderBottom:"2px solid #F3F4F6", textTransform:"uppercase", letterSpacing:0.5 }}>{h}</th>
                        ))}</tr>
                      </thead>
                      <tbody>
                        {tasks.slice().reverse().map(t => {
                          const k = kids.find(x => x.id === t.kidId);
                          const p = prog(t.programId);
                          return (
                            <tr key={t.id} style={{ borderBottom:"1px solid #F9FAFB" }}>
                              <td style={{ padding:"11px 12px", fontSize:14 }}>
                                {k && <span style={{ display:"flex", alignItems:"center", gap:7 }}><span style={{ background:k.color, borderRadius:6, padding:"2px 6px", fontSize:13 }}>{k.avatar}</span><strong>{k.name}</strong></span>}
                              </td>
                              <td style={{ padding:"11px 12px", fontSize:14 }}>{p?.emoji} {p?.name}</td>
                              <td style={{ padding:"11px 12px" }}>
                                <span style={{
                                  background: t.status === "completed" ? (t.score >= 70 ? "#D1FAE5" : "#FEF3C7") : "#F3F4F6",
                                  color:      t.status === "completed" ? (t.score >= 70 ? "#065F46"  : "#92400E") : "#9CA3AF",
                                  borderRadius:8, padding:"3px 10px", fontSize:12, fontWeight:700,
                                }}>
                                  {t.status === "completed" ? `${t.score}%` : "⏳ Pending"}
                                </span>
                              </td>
                              <td style={{ padding:"11px 12px", fontSize:13, color:"#6B7280" }}>
                                {t.correct != null ? `${t.correct} / ${t.total}` : "—"}
                              </td>
                              <td style={{ padding:"11px 12px", fontSize:12, color:"#9CA3AF" }}>{t.at || "—"}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </>)}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
