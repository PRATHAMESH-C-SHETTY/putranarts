import { useState, useEffect, useRef, useCallback } from "react";

/* ─── Global Styles ─────────────────────────────────────────────────────────── */
(() => {
  if (document.head.querySelector("style[data-putran]")) return;
  const s = document.createElement("style");
  s.setAttribute("data-putran", "1");
  s.textContent = `
@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Inter:wght@300;400;500;600&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html,body{background:#020B18;color:#E8F3FF;-webkit-font-smoothing:antialiased;overflow-x:hidden}
::-webkit-scrollbar{width:5px}
::-webkit-scrollbar-track{background:#020B18}
::-webkit-scrollbar-thumb{background:#1E4FC2;border-radius:4px}
input,textarea,select{color:#E8F3FF;font-family:'Inter',sans-serif;outline:none}
input::placeholder,textarea::placeholder{color:#3B6DA8}
select option{background:#061428;color:#E8F3FF}

@keyframes shimmer{0%{background-position:-400% 0}100%{background-position:400% 0}}
@keyframes fadeUp{from{opacity:0;transform:translateY(26px)}to{opacity:1;transform:translateY(0)}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes floatY{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}
@keyframes orbPulse{0%,100%{box-shadow:0 0 18px rgba(30,79,194,.55),0 0 36px rgba(99,57,210,.25)}50%{box-shadow:0 0 28px rgba(30,79,194,.8),0 0 56px rgba(99,57,210,.4)}}
@keyframes heartPop{0%{opacity:0;transform:scale(.2) rotate(-10deg)}30%{opacity:1;transform:scale(1.55) rotate(5deg)}65%{opacity:1;transform:scale(1) rotate(0)}100%{opacity:0;transform:scale(1.1)}}
@keyframes slideDown{from{opacity:0;max-height:0;transform:translateY(-6px)}to{opacity:1;max-height:900px;transform:translateY(0)}}
@keyframes gradShift{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
@keyframes notifPop{0%{opacity:0;transform:translateX(40px)}15%{opacity:1;transform:translateX(0)}85%{opacity:1;transform:translateX(0)}100%{opacity:0;transform:translateX(40px)}}
@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}

.ihover{transition:opacity .18s,transform .18s}
.ihover:hover{opacity:.82;transform:translateY(-1px)}
.ihover:active{transform:scale(.96)}
`;
  document.head.appendChild(s);
})();

/* ─── Web Particle Canvas (white network style) ─────────────────────────────── */
function WebCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    const ctx = c.getContext("2d");
    let W, H, raf;
    const resize = () => { W = c.width = window.innerWidth; H = c.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);

    const N = 110;
    const LINK_DIST = 140;
    const pts = Array.from({ length: N }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .38, vy: (Math.random() - .5) * .38,
      r: Math.random() * 1.8 + .6,
      a: Math.random() * .55 + .25,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < N; i++) {
        for (let j = i + 1; j < N; j++) {
          const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < LINK_DIST) {
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.strokeStyle = `rgba(120,170,255,${.13 * (1 - d / LINK_DIST)})`;
            ctx.lineWidth = .7;
            ctx.stroke();
          }
        }
      }
      pts.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(160,200,255,${p.a})`;
        ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }} />;
}

/* ─── Toast Notification ────────────────────────────────────────────────────── */
function Toast({ msg, color = "#22C55E", onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 3200); return () => clearTimeout(t); }, []);
  return (
    <div style={{
      position: "fixed", bottom: 24, right: 24, zIndex: 9999,
      background: "#071428", border: `1px solid ${color}55`,
      borderLeft: `3px solid ${color}`, borderRadius: 10,
      padding: "14px 20px", display: "flex", alignItems: "center", gap: 10,
      boxShadow: `0 4px 24px rgba(0,0,0,.5), 0 0 20px ${color}20`,
      animation: "notifPop 3.2s ease forwards", maxWidth: 300,
    }}>
      <span style={{ fontSize: 16, color }}>{color === "#22C55E" ? "✓" : color === "#F87171" ? "!" : "⬇"}</span>
      <span style={{ color: "#DCF0FF", fontSize: 13, fontWeight: 500 }}>{msg}</span>
    </div>
  );
}

/* ─── Helpers ───────────────────────────────────────────────────────────────── */
const ADMIN = { u: "artist", p: "studio2024" };
const uid = () => Math.random().toString(36).slice(2, 10);
const ago = ts => {
  const d = Date.now() - ts;
  if (d < 60000) return "just now";
  if (d < 3600000) return `${Math.floor(d / 60000)}m ago`;
  if (d < 86400000) return `${Math.floor(d / 3600000)}h ago`;
  return `${Math.floor(d / 86400000)}d ago`;
};

const MC = {
  "Oil on Canvas": { c: "#FBA351", bg: "rgba(251,163,81,.13)", bd: "rgba(251,163,81,.32)" },
  "Digital Art":   { c: "#C084FC", bg: "rgba(192,132,252,.13)", bd: "rgba(192,132,252,.32)" },
  "Watercolour":   { c: "#22D3EE", bg: "rgba(34,211,238,.13)", bd: "rgba(34,211,238,.32)" },
  "Acrylic":       { c: "#4ADE80", bg: "rgba(74,222,128,.13)", bd: "rgba(74,222,128,.32)" },
  "Photography":   { c: "#F472B6", bg: "rgba(244,114,182,.13)", bd: "rgba(244,114,182,.32)" },
  "Mixed Media":   { c: "#F87171", bg: "rgba(248,113,113,.13)", bd: "rgba(248,113,113,.32)" },
};
const getMC = m => MC[m] || { c: "#60A5FA", bg: "rgba(96,165,250,.13)", bd: "rgba(96,165,250,.32)" };

const SEED = [
  { id: "s1", title: "Whispers of Gold", medium: "Oil on Canvas", year: "2024",
    url: "https://images.unsplash.com/photo-1547891654-e66ed7ebb968?w=900&q=85",
    likes: 142, comments: [
      { id: "c1", user: "Luna", text: "This piece is absolutely breathtaking!", likes: 12, hidden: false, ts: Date.now() - 3600000 },
      { id: "c2", user: "Marco", text: "The texture and depth here is unreal.", likes: 7, hidden: false, ts: Date.now() - 7200000 },
    ] },
  { id: "s2", title: "Fractured Light", medium: "Digital Art", year: "2024",
    url: "https://images.unsplash.com/photo-1549490349-8643362247b5?w=900&q=85",
    likes: 98, comments: [
      { id: "c3", user: "Zara", text: "The colours speak to my soul.", likes: 5, hidden: false, ts: Date.now() - 1800000 },
    ] },
  { id: "s3", title: "Solitude", medium: "Watercolour", year: "2023",
    url: "https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=900&q=85",
    likes: 211, comments: [] },
  { id: "s4", title: "Urban Reverie", medium: "Acrylic", year: "2023",
    url: "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=900&q=85",
    likes: 76, comments: [
      { id: "c4", user: "Kai", text: "The contrast is magnificent.", likes: 3, hidden: false, ts: Date.now() - 900000 },
    ] },
  { id: "s5", title: "Eternal Bloom", medium: "Photography", year: "2024",
    url: "https://images.unsplash.com/photo-1504700610630-ac6aba3536d3?w=900&q=85",
    likes: 189, comments: [] },
  { id: "s6", title: "The Void Speaks", medium: "Mixed Media", year: "2024",
    url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=900&q=85",
    likes: 64, comments: [] },
];

const loadArts = () => { try { const s = localStorage.getItem("pg_arts"); return s ? JSON.parse(s) : SEED; } catch { return SEED; } };
const saveArts = a => { try { localStorage.setItem("pg_arts", JSON.stringify(a)); } catch {} };
const loadDownloads = () => { try { return JSON.parse(localStorage.getItem("pg_downloads") || "[]"); } catch { return []; } };
const saveDownload = item => {
  try {
    const list = loadDownloads().filter(d => d.id !== item.id);
    list.unshift({ ...item, downloadedAt: Date.now() });
    localStorage.setItem("pg_downloads", JSON.stringify(list.slice(0, 50)));
  } catch {}
};

/* ─── Download (blob fetch → real file, then localStorage record) ───────────── */
async function downloadImage(post, onToast) {
  onToast("Downloading…", "#60A5FA");
  try {
    const resp = await fetch(post.url, { mode: "cors" });
    if (!resp.ok) throw new Error("cors");
    const blob = await resp.blob();
    const ext = blob.type.includes("png") ? "png" : blob.type.includes("gif") ? "gif" : "jpg";
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${post.title.replace(/[^a-z0-9]/gi, "_")}.${ext}`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    saveDownload({ id: post.id, title: post.title, url: post.url, medium: post.medium, year: post.year });
    onToast(`"${post.title}" saved!`, "#22C55E");
  } catch {
    window.open(post.url, "_blank");
    saveDownload({ id: post.id, title: post.title, url: post.url, medium: post.medium, year: post.year });
    onToast("Opened in new tab & recorded", "#FBA351");
  }
}

/* ─── Responsive Hook ───────────────────────────────────────────────────────── */
function useBreakpoint() {
  const [w, setW] = useState(window.innerWidth);
  useEffect(() => {
    const fn = () => setW(window.innerWidth);
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);
  return { w, bp: w < 640 ? "mobile" : w < 1024 ? "tablet" : "desktop", cols: w < 640 ? 1 : w < 1024 ? 2 : 3 };
}

/* ─── Orb Logo ──────────────────────────────────────────────────────────────── */
function Orb({ size = 38 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%", flexShrink: 0,
      background: "linear-gradient(135deg,#1D4ED8 0%,#6339D2 55%,#0EA5E9 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: Math.round(size * .38), color: "#fff", fontWeight: 700,
      animation: "orbPulse 3s ease-in-out infinite",
    }}>✦</div>
  );
}

/* ─── Overlay wrapper ───────────────────────────────────────────────────────── */
function Overlay({ onClick, children }) {
  return (
    <div onClick={onClick} style={{
      position: "fixed", inset: 0, background: "rgba(1,6,14,.92)", zIndex: 1000,
      display: "flex", alignItems: "center", justifyContent: "center",
      backdropFilter: "blur(16px)", animation: "fadeIn .2s ease",
    }}>{children}</div>
  );
}

/* ─── Name Prompt ───────────────────────────────────────────────────────────── */
function NamePrompt({ onDone }) {
  const [name, setName] = useState("");
  return (
    <Overlay>
      <div style={{ ...S.modal, textAlign: "center" }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 18, animation: "floatY 3s ease-in-out infinite" }}><Orb size={56} /></div>
        <h2 style={S.modalH}>Welcome to the Gallery</h2>
        <p style={{ color: "#8BBCE8", fontSize: 14, marginBottom: 24, lineHeight: 1.7, marginTop: 8 }}>
          Enter your name to join the conversation and leave your mark on the artworks you love.
        </p>
        <label style={S.label}>Your Name</label>
        <input style={S.inp} placeholder="e.g. Luna, Marco…" value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => e.key === "Enter" && onDone(name.trim() || "Visitor")} autoFocus />
        <button className="ihover" style={S.primaryBtn} onClick={() => onDone(name.trim() || "Visitor")}>Enter Gallery →</button>
        <button style={S.ghostLink} onClick={() => onDone("Anonymous")}>Continue anonymously</button>
      </div>
    </Overlay>
  );
}

/* ─── Login Modal ───────────────────────────────────────────────────────────── */
function LoginModal({ onLogin, onClose }) {
  const [u, setU] = useState(""); const [p, setP] = useState(""); const [err, setErr] = useState("");
  const attempt = () => u === ADMIN.u && p === ADMIN.p ? onLogin() : setErr("Invalid credentials. Please try again.");
  return (
    <Overlay onClick={onClose}>
      <div style={S.modal} onClick={e => e.stopPropagation()}>
        <div style={{ textAlign: "center", marginBottom: 22 }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}><Orb size={44} /></div>
          <h2 style={S.modalH}>Artist Studio</h2>
          <p style={{ color: "#8BBCE8", fontSize: 13, marginTop: 6 }}>Private artist portal</p>
        </div>
        <label style={S.label}>Username</label>
        <input style={S.inp} placeholder="artist" value={u} onChange={e => setU(e.target.value)} autoFocus />
        <label style={S.label}>Password</label>
        <input style={S.inp} type="password" placeholder="••••••••" value={p}
          onChange={e => setP(e.target.value)}
          onKeyDown={e => e.key === "Enter" && attempt()} />
        {err && <p style={{ color: "#F87171", fontSize: 13, marginBottom: 14, textAlign: "center", background: "rgba(248,113,113,.08)", borderRadius: 8, padding: "9px 14px", border: "1px solid rgba(248,113,113,.22)", lineHeight: 1.4 }}>{err}</p>}
        <button className="ihover" style={S.primaryBtn} onClick={attempt}>Enter Studio</button>
        <button style={S.ghostLink} onClick={onClose}>Cancel</button>
      </div>
    </Overlay>
  );
}

/* ─── Upload Modal ──────────────────────────────────────────────────────────── */
function UploadModal({ onUpload, onClose }) {
  const [title, setTitle] = useState(""); const [medium, setMedium] = useState("");
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [url, setUrl] = useState(""); const [preview, setPreview] = useState(null);
  const fileRef = useRef();
  const mc = getMC(medium);
  const handleFile = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = ev => { setPreview(ev.target.result); setUrl(""); }; r.readAsDataURL(f); };
  const ready = !!(title && (url || preview));
  const publish = () => { if (!ready) return; onUpload({ id: uid(), title, medium, year, url: preview || url, likes: 0, comments: [] }); onClose(); };

  return (
    <Overlay onClick={onClose}>
      <div style={{ ...S.modal, maxWidth: 460, width: "93%" }} onClick={e => e.stopPropagation()}>
        <h2 style={{ ...S.modalH, marginBottom: 22 }}>Publish Artwork</h2>
        <label style={S.label}>Title <span style={{ color: "#F87171" }}>*</span></label>
        <input style={S.inp} placeholder="e.g. Whispers of Gold" value={title} onChange={e => setTitle(e.target.value)} />
        <label style={S.label}>Medium</label>
        <select style={{ ...S.inp, background: "#040E1C" }} value={medium} onChange={e => setMedium(e.target.value)}>
          <option value="">— Select medium —</option>
          {Object.keys(MC).map(m => <option key={m}>{m}</option>)}
          <option value="Other">Other</option>
        </select>
        <label style={S.label}>Year</label>
        <input style={S.inp} placeholder="2024" value={year} onChange={e => setYear(e.target.value)} />
        <label style={S.label}>Image URL</label>
        <input style={S.inp} placeholder="https://…" value={url} onChange={e => { setUrl(e.target.value); setPreview(null); }} />
        <button className="ihover" style={{ ...S.outlineBtn, marginBottom: 14 }} onClick={() => fileRef.current.click()}>
          {preview ? "✓ Image selected — click to change" : "⬆  Upload from device"}
        </button>
        <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleFile} />
        {(preview || url) && <img src={preview || url} alt="preview" style={{ width: "100%", borderRadius: 10, marginBottom: 14, maxHeight: 180, objectFit: "cover", border: `1px solid ${mc.bd}` }} />}
        <button className="ihover" style={{ ...S.primaryBtn, opacity: ready ? 1 : .35, pointerEvents: ready ? "all" : "none" }} onClick={publish}>Publish Artwork</button>
        <button style={S.ghostLink} onClick={onClose}>Cancel</button>
      </div>
    </Overlay>
  );
}

/* ─── Downloads Modal ───────────────────────────────────────────────────────── */
function DownloadsModal({ onClose }) {
  const [list, setList] = useState(loadDownloads);
  const clear = () => { localStorage.removeItem("pg_downloads"); setList([]); };
  return (
    <Overlay onClick={onClose}>
      <div style={{ ...S.modal, maxWidth: 480, width: "93%", maxHeight: "86vh", overflowY: "auto" }} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} style={S.closeBtn}>✕</button>
        <h2 style={{ ...S.modalH, marginBottom: 4 }}>My Downloads</h2>
        <p style={{ color: "#8BBCE8", fontSize: 13, textAlign: "center", marginBottom: 20, marginTop: 6 }}>
          Artworks you've downloaded — stored locally on this device
        </p>
        {list.length === 0 ? (
          <div style={{ textAlign: "center", padding: "32px 0" }}>
            <div style={{ fontSize: 44, marginBottom: 14 }}>📁</div>
            <p style={{ fontSize: 14, color: "#7BAFD4", fontWeight: 500 }}>No downloads yet</p>
            <p style={{ fontSize: 13, color: "#5A8FCA", marginTop: 8 }}>Download any artwork to see it recorded here.</p>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <span style={{ fontSize: 12, color: "#7BAFD4", fontWeight: 500 }}>{list.length} artwork{list.length !== 1 ? "s" : ""} saved</span>
              <button onClick={clear} style={{ background: "rgba(248,113,113,.09)", border: "1px solid rgba(248,113,113,.22)", color: "#F87171", fontSize: 12, padding: "5px 12px", borderRadius: 8, cursor: "pointer", fontFamily: "'Inter',sans-serif", fontWeight: 500 }}>Clear all</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {list.map((d, i) => {
                const mc = getMC(d.medium);
                return (
                  <div key={i} style={{ display: "flex", gap: 12, background: "rgba(30,79,194,.07)", border: "1px solid rgba(30,79,194,.16)", borderRadius: 12, padding: 12, alignItems: "center" }}>
                    <img src={d.url} alt={d.title} style={{ width: 52, height: 52, borderRadius: 8, objectFit: "cover", flexShrink: 0, border: `1px solid ${mc.bd}` }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontFamily: "'Cinzel',serif", fontSize: 13, color: "#E8F3FF", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{d.title}</div>
                      {d.medium && <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 20, background: mc.bg, color: mc.c, border: `1px solid ${mc.bd}`, display: "inline-block", marginTop: 4 }}>{d.medium}</span>}
                      <div style={{ fontSize: 11, color: "#6B9FCA", marginTop: 5 }}>Downloaded {ago(d.downloadedAt)}</div>
                    </div>
                    <button className="ihover" onClick={() => window.open(d.url, "_blank")} style={{ background: "rgba(34,211,238,.09)", border: "1px solid rgba(34,211,238,.25)", color: "#22D3EE", fontSize: 12, padding: "6px 12px", borderRadius: 8, cursor: "pointer", fontFamily: "'Inter',sans-serif", fontWeight: 500, flexShrink: 0 }}>View</button>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </Overlay>
  );
}

/* ─── Comments Panel ────────────────────────────────────────────────────────── */
function CommentsPanel({ post, isAdmin, visitorName, onChange }) {
  const [text, setText] = useState("");
  const [guestName, setGuestName] = useState(visitorName || "");

  const add = () => {
    if (!text.trim()) return;
    onChange({ ...post, comments: [...post.comments, { id: uid(), user: guestName.trim() || "Anonymous", text: text.trim(), likes: 0, hidden: false, ts: Date.now() }] });
    setText("");
  };
  const likeC = id => {
    const k = `cl_${post.id}_${id}`, had = localStorage.getItem(k);
    if (had) localStorage.removeItem(k); else localStorage.setItem(k, "1");
    onChange({ ...post, comments: post.comments.map(c => c.id === id ? { ...c, likes: c.likes + (had ? -1 : 1) } : c) });
  };
  const hideC = id => onChange({ ...post, comments: post.comments.map(c => c.id === id ? { ...c, hidden: !c.hidden } : c) });
  const delC = id => onChange({ ...post, comments: post.comments.filter(c => c.id !== id) });
  const visible = post.comments.filter(c => isAdmin || !c.hidden);

  return (
    <div style={{ animation: "slideDown .28s ease", overflow: "hidden" }}>
      <div style={{ height: 1, background: "linear-gradient(to right,transparent,rgba(30,79,194,.3),transparent)", margin: "0 16px" }} />

      {/* Comment list */}
      <div style={{ maxHeight: 280, overflowY: "auto", padding: "14px 16px 6px" }}>
        {visible.length === 0 ? (
          <div style={{ textAlign: "center", padding: "20px 0" }}>
            <div style={{ fontSize: 30, marginBottom: 8 }}>💬</div>
            <p style={{ fontSize: 13, color: "#7BAFD4", fontWeight: 500 }}>No comments yet</p>
            <p style={{ fontSize: 12, color: "#5A8FCA", marginTop: 4 }}>Be the first to share your thoughts!</p>
          </div>
        ) : visible.map(c => (
          <div key={c.id} style={{ marginBottom: 14, opacity: c.hidden ? .35 : 1, transition: "opacity .2s" }}>
            <div style={{ display: "flex", gap: 8, justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#7DD3FC", marginRight: 6 }}>{c.user}</span>
                {c.hidden && isAdmin && <span style={{ fontSize: 10, color: "#F87171", marginRight: 4, fontWeight: 600 }}>[hidden]</span>}
                <span style={{ fontSize: 13, color: "#C8E2F8", lineHeight: 1.55 }}>{c.text}</span>
              </div>
              <div style={{ display: "flex", gap: 4, flexShrink: 0, marginTop: 1 }}>
                <button onClick={() => likeC(c.id)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 12, padding: "2px 6px", color: c.likes > 0 ? "#F472B6" : "#6B9FCA", fontFamily: "'Inter',sans-serif", fontWeight: 500 }}>
                  ♥{c.likes > 0 ? ` ${c.likes}` : ""}
                </button>
                {isAdmin && <>
                  <button onClick={() => hideC(c.id)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 12, padding: "2px 4px", color: "#6B9FCA" }}>{c.hidden ? "👁" : "🚫"}</button>
                  <button onClick={() => delC(c.id)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 12, padding: "2px 4px", color: "#F87171" }}>✕</button>
                </>}
              </div>
            </div>
            <div style={{ fontSize: 10, color: "#3D6D9E", marginTop: 3, fontWeight: 500 }}>{ago(c.ts)}</div>
          </div>
        ))}
      </div>

      {/* Input */}
      <div style={{ padding: "8px 14px 14px", display: "flex", gap: 8, flexWrap: "wrap", alignItems: "flex-end" }}>
        {!visitorName && !isAdmin && (
          <div style={{ flex: "0 0 90px" }}>
            <label style={{ ...S.label, marginBottom: 4 }}>Name</label>
            <input style={{ ...S.inp, marginBottom: 0, fontSize: 12, padding: "8px 10px" }} placeholder="Your name" value={guestName} onChange={e => setGuestName(e.target.value)} />
          </div>
        )}
        <div style={{ flex: 1, minWidth: 140 }}>
          {(!visitorName && !isAdmin) && <label style={{ ...S.label, marginBottom: 4 }}>Comment</label>}
          <input style={{ ...S.inp, marginBottom: 0, fontSize: 13, padding: "9px 12px" }}
            placeholder="Write a comment…" value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={e => e.key === "Enter" && add()} />
        </div>
        <button className="ihover" onClick={add} style={S.postBtn}>Post</button>
      </div>
    </div>
  );
}

/* ─── Art Card ──────────────────────────────────────────────────────────────── */
function ArtCard({ post, isAdmin, visitorName, onUpdate, onDelete, onOpen, cols, onToast }) {
  const [loaded, setLoaded] = useState(false);
  const [liked, setLiked] = useState(!!localStorage.getItem(`lk_${post.id}`));
  const [heart, setHeart] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [dlDone, setDlDone] = useState(loadDownloads().some(d => d.id === post.id));
  const lastTap = useRef(0);
  const mc = getMC(post.medium);
  const visibleCount = post.comments.filter(c => isAdmin || !c.hidden).length;

  const toggleLike = () => {
    const k = `lk_${post.id}`, next = !liked;
    setLiked(next);
    if (next) localStorage.setItem(k, "1"); else localStorage.removeItem(k);
    onUpdate({ ...post, likes: post.likes + (next ? 1 : -1) });
  };
  const dblTap = () => {
    const now = Date.now();
    if (now - lastTap.current < 320) { if (!liked) toggleLike(); setHeart(true); setTimeout(() => setHeart(false), 900); }
    lastTap.current = now;
  };
  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    await downloadImage(post, onToast);
    setDownloading(false);
    setDlDone(true);
  };

  return (
    <div style={{ background: "linear-gradient(170deg,#06111E 0%,#040C18 100%)", border: "1px solid rgba(30,79,194,.2)", borderRadius: 16, overflow: "hidden", height: "100%", transition: "transform .22s,box-shadow .22s" }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 12px 40px rgba(30,79,194,.18)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "13px 14px" }}>
        <div style={{ width: 36, height: 36, borderRadius: "50%", background: mc.bg, border: `1.5px solid ${mc.bd}`, display: "flex", alignItems: "center", justifyContent: "center", color: mc.c, fontSize: 15, flexShrink: 0, boxShadow: `0 0 10px ${mc.c}33` }}>✦</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#DCF0FF", letterSpacing: .2 }}>The Artist</div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 3, flexWrap: "wrap" }}>
            {post.medium && <span style={{ fontSize: 10, padding: "2px 9px", borderRadius: 20, background: mc.bg, color: mc.c, border: `1px solid ${mc.bd}`, letterSpacing: .4, fontWeight: 600 }}>{post.medium}</span>}
            {post.year && <span style={{ fontSize: 11, color: "#6B9FCA", fontWeight: 500 }}>{post.year}</span>}
          </div>
        </div>
        {isAdmin && <button onClick={() => onDelete(post.id)} style={{ background: "rgba(248,113,113,.1)", border: "1px solid rgba(248,113,113,.26)", color: "#F87171", cursor: "pointer", padding: "4px 8px", borderRadius: 7, fontSize: 12, flexShrink: 0, fontFamily: "'Inter',sans-serif" }}>✕</button>}
      </div>

      {/* Image */}
      <div style={{ position: "relative", cursor: "pointer", overflow: "hidden", background: "#020914" }} onClick={dblTap}>
        {!loaded && <div style={{ width: "100%", aspectRatio: cols === 1 ? "16/9" : "4/3", background: "linear-gradient(90deg,#040C18 25%,#081424 50%,#040C18 75%)", backgroundSize: "400% 100%", animation: "shimmer 1.8s infinite" }} />}
        <img src={post.url} alt={post.title}
          style={{ width: "100%", display: "block", aspectRatio: cols === 1 ? "16/9" : "4/3", objectFit: "cover", opacity: loaded ? 1 : 0, transition: "opacity .4s" }}
          onLoad={() => setLoaded(true)}
          onDoubleClick={() => onOpen(post)}
          onClick={e => { if (e.detail >= 2) onOpen(post); }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top,rgba(2,9,20,.84) 0%,rgba(2,9,20,.06) 55%,transparent 100%)", pointerEvents: "none" }} />
        {/* Title on image */}
        <div style={{ position: "absolute", bottom: 46, left: 14, right: 52, pointerEvents: "none" }}>
          <div style={{ fontFamily: "'Cinzel',serif", fontSize: cols === 1 ? 18 : 14, color: "#FFFFFF", textShadow: "0 1px 6px rgba(0,0,0,1),0 2px 18px rgba(0,0,0,.9)", lineHeight: 1.3, letterSpacing: .5, fontWeight: 600 }}>{post.title}</div>
        </div>
        {heart && <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 86, pointerEvents: "none", animation: "heartPop .9s ease-out forwards" }}>❤️</div>}
        <button onClick={e => { e.stopPropagation(); onOpen(post); }} style={{ position: "absolute", bottom: 10, right: 10, background: "rgba(2,9,20,.78)", border: "1px solid rgba(96,165,250,.3)", color: "#93C5FD", borderRadius: 7, width: 30, height: 30, cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(6px)" }}>⛶</button>
      </div>

      {/* Actions */}
      <div style={{ display: "flex", alignItems: "center", padding: "8px 10px 7px", gap: 4 }}>
        {/* Like */}
        <button className="ihover" onClick={toggleLike} style={{ background: liked ? "rgba(244,114,182,.11)" : "transparent", border: liked ? "1px solid rgba(244,114,182,.28)" : "1px solid transparent", cursor: "pointer", display: "flex", alignItems: "center", gap: 5, padding: "6px 10px", borderRadius: 8, color: liked ? "#F472B6" : "#93C5FD", fontFamily: "'Inter',sans-serif", fontSize: 13, fontWeight: 500, transition: "all .2s" }}>
          <span style={{ fontSize: 17 }}>{liked ? "♥" : "♡"}</span> {post.likes}
        </button>

        {/* Comments */}
        <button className="ihover" onClick={() => setShowComments(v => !v)} style={{ background: showComments ? "rgba(96,165,250,.1)" : "transparent", border: showComments ? "1px solid rgba(96,165,250,.3)" : "1px solid transparent", cursor: "pointer", display: "flex", alignItems: "center", gap: 5, padding: "6px 10px", borderRadius: 8, color: showComments ? "#93C5FD" : "#7BAFD4", fontFamily: "'Inter',sans-serif", fontSize: 13, fontWeight: 500, transition: "all .2s" }}>
          <span style={{ fontSize: 15 }}>💬</span> {visibleCount}
          {visibleCount > 0 && !showComments && <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#60A5FA", display: "inline-block" }} />}
        </button>

        {/* Download */}
        <button className="ihover" onClick={handleDownload} title={dlDone ? "Re-download" : "Download artwork"} style={{ background: dlDone ? "rgba(74,222,128,.09)" : "transparent", border: dlDone ? "1px solid rgba(74,222,128,.25)" : "1px solid transparent", cursor: downloading ? "wait" : "pointer", display: "flex", alignItems: "center", gap: 5, padding: "6px 10px", borderRadius: 8, color: dlDone ? "#4ADE80" : "#7BAFD4", fontFamily: "'Inter',sans-serif", fontSize: 13, fontWeight: 500, transition: "all .2s", marginLeft: "auto" }}>
          {downloading ? <span style={{ display: "inline-block", animation: "spin .7s linear infinite" }}>⟳</span> : <span style={{ fontSize: 15 }}>⬇</span>}
          {dlDone && <span style={{ fontSize: 11, color: "#4ADE80", fontWeight: 600 }}>Saved</span>}
        </button>
      </div>

      {/* Comments panel (toggled) */}
      {showComments && <CommentsPanel post={post} isAdmin={isAdmin} visitorName={visitorName} onChange={onUpdate} />}
    </div>
  );
}

/* ─── Detail / Lightbox ─────────────────────────────────────────────────────── */
function DetailView({ post, isAdmin, visitorName, onUpdate, onClose, onToast }) {
  const [lp, setLp] = useState(post);
  const [liked, setLiked] = useState(!!localStorage.getItem(`lk_${post.id}`));
  const [downloading, setDownloading] = useState(false);
  const { w } = useBreakpoint();
  const isMobile = w < 768;
  const mc = getMC(lp.medium);
  useEffect(() => setLp(post), [post]);

  const toggleLike = () => {
    const k = `lk_${post.id}`, next = !liked;
    setLiked(next);
    if (next) localStorage.setItem(k, "1"); else localStorage.removeItem(k);
    const u = { ...lp, likes: lp.likes + (next ? 1 : -1) };
    setLp(u); onUpdate(u);
  };
  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    await downloadImage(lp, onToast);
    setDownloading(false);
  };

  return (
    <Overlay onClick={onClose}>
      <div style={{ background: "linear-gradient(170deg,#06111E,#030C18)", border: "1px solid rgba(30,79,194,.22)", borderRadius: 18, width: "96%", maxWidth: isMobile ? 500 : 960, height: isMobile ? "94vh" : "88vh", maxHeight: 760, position: "relative", display: "flex", flexDirection: isMobile ? "column" : "row", overflow: "hidden", boxShadow: "0 0 80px rgba(30,79,194,.14),0 0 120px rgba(99,57,210,.07)" }} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} style={S.closeBtn}>✕</button>

        {/* Image */}
        <div style={{ flex: isMobile ? "0 0 42%" : "0 0 56%", background: "#020914", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", position: "relative", minHeight: isMobile ? 210 : 0 }}>
          <img src={lp.url} alt={lp.title} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
          {!isMobile && <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to right,transparent 78%,rgba(6,17,30,1))", pointerEvents: "none" }} />}
        </div>

        {/* Info */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflowY: "auto", minWidth: 0 }}>
          <div style={{ padding: "20px 20px 10px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <div style={{ width: 34, height: 34, borderRadius: "50%", background: mc.bg, border: `1.5px solid ${mc.bd}`, display: "flex", alignItems: "center", justifyContent: "center", color: mc.c, fontSize: 14 }}>✦</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#DCF0FF" }}>The Artist</div>
                {lp.medium && <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 20, background: mc.bg, color: mc.c, border: `1px solid ${mc.bd}`, display: "inline-block", marginTop: 3, fontWeight: 600 }}>{lp.medium}</span>}
              </div>
            </div>
            <div style={{ fontFamily: "'Cinzel',serif", fontSize: 22, color: "#F0F8FF", lineHeight: 1.25, marginBottom: 4, fontWeight: 700 }}>{lp.title}</div>
            {lp.year && <div style={{ fontSize: 12, color: "#7BAFD4", marginBottom: 16, fontWeight: 500 }}>{lp.year}</div>}
          </div>
          <div style={{ flex: 1, overflowY: "auto" }}>
            <CommentsPanel post={lp} isAdmin={isAdmin} visitorName={visitorName} onChange={u => { setLp(u); onUpdate(u); }} />
          </div>
          <div style={{ borderTop: "1px solid rgba(30,79,194,.14)", padding: "12px 16px", display: "flex", gap: 8, alignItems: "center" }}>
            <button className="ihover" onClick={toggleLike} style={{ background: liked ? "rgba(244,114,182,.11)" : "transparent", border: liked ? "1px solid rgba(244,114,182,.28)" : "1px solid rgba(30,79,194,.2)", cursor: "pointer", display: "flex", alignItems: "center", gap: 5, padding: "7px 14px", borderRadius: 8, color: liked ? "#F472B6" : "#93C5FD", fontFamily: "'Inter',sans-serif", fontSize: 13, fontWeight: 500 }}>
              {liked ? "♥" : "♡"} {lp.likes}
            </button>
            <button className="ihover" onClick={handleDownload} style={{ background: "rgba(34,211,238,.08)", border: "1px solid rgba(34,211,238,.22)", cursor: downloading ? "wait" : "pointer", display: "flex", alignItems: "center", gap: 6, padding: "7px 16px", borderRadius: 8, color: "#22D3EE", fontFamily: "'Inter',sans-serif", fontSize: 13, fontWeight: 500, marginLeft: "auto" }}>
              {downloading ? <span style={{ animation: "spin .7s linear infinite", display: "inline-block" }}>⟳</span> : "⬇"} Download
            </button>
          </div>
        </div>
      </div>
    </Overlay>
  );
}

/* ─── Analytics Dashboard ───────────────────────────────────────────────────── */
function Dashboard({ arts, onClose }) {
  const totalLikes = arts.reduce((s, a) => s + a.likes, 0);
  const totalComments = arts.reduce((s, a) => s + a.comments.length, 0);
  const top = [...arts].sort((a, b) => b.likes - a.likes)[0];
  const recent = arts.flatMap(a => a.comments.map(c => ({ ...c, artTitle: a.title }))).sort((a, b) => b.ts - a.ts).slice(0, 10);
  const stats = [
    { label: "Artworks", val: arts.length, c: "#60A5FA" },
    { label: "Total Likes", val: totalLikes, c: "#F472B6" },
    { label: "Comments", val: totalComments, c: "#C084FC" },
  ];
  return (
    <Overlay onClick={onClose}>
      <div style={{ ...S.modal, maxWidth: 520, width: "93%", maxHeight: "88vh", overflowY: "auto" }} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} style={S.closeBtn}>✕</button>
        <h2 style={{ ...S.modalH, marginBottom: 4 }}>Studio Analytics</h2>
        <p style={{ color: "#8BBCE8", fontSize: 13, textAlign: "center", marginBottom: 22, marginTop: 6 }}>Real-time gallery overview</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 22 }}>
          {stats.map(({ label, val, c }) => (
            <div key={label} style={{ background: `${c}11`, border: `1px solid ${c}30`, borderRadius: 14, padding: "18px 10px", textAlign: "center" }}>
              <div style={{ fontFamily: "'Cinzel',serif", fontSize: 30, color: c, fontWeight: 700, lineHeight: 1 }}>{val}</div>
              <div style={{ fontSize: 10, color: `${c}CC`, textTransform: "uppercase", letterSpacing: 1.5, marginTop: 8, fontWeight: 700 }}>{label}</div>
            </div>
          ))}
        </div>
        {top && (
          <div style={{ marginBottom: 20 }}>
            <div style={S.sectionLbl}>Most Loved</div>
            <div style={{ display: "flex", gap: 12, background: "rgba(30,79,194,.07)", border: "1px solid rgba(30,79,194,.18)", borderRadius: 12, padding: 14, alignItems: "center" }}>
              <img src={top.url} alt={top.title} style={{ width: 54, height: 54, borderRadius: 10, objectFit: "cover", border: "1px solid rgba(30,79,194,.22)" }} />
              <div>
                <div style={{ fontFamily: "'Cinzel',serif", fontSize: 15, color: "#E8F3FF", fontWeight: 600 }}>{top.title}</div>
                <div style={{ color: "#8BBCE8", fontSize: 12, marginTop: 5, fontWeight: 500 }}>♥ {top.likes} · 💬 {top.comments.length}</div>
              </div>
            </div>
          </div>
        )}
        <div style={S.sectionLbl}>Recent Comments</div>
        <div style={{ maxHeight: 220, overflowY: "auto" }}>
          {recent.length === 0
            ? <p style={{ color: "#7BAFD4", fontSize: 13, padding: "12px 0" }}>No comments yet.</p>
            : recent.map((c, i) => (
              <div key={i} style={{ padding: "10px 0", borderBottom: "1px solid rgba(30,79,194,.1)" }}>
                <span style={{ color: "#7DD3FC", fontSize: 13, fontWeight: 600 }}>{c.user}</span>
                <span style={{ color: "#6B9FCA", fontSize: 12 }}> on </span>
                <em style={{ color: "#8BBCE8", fontSize: 12 }}>{c.artTitle}</em>
                <span style={{ color: "#6B9FCA", fontSize: 12 }}>: </span>
                <span style={{ color: "#C8E2F8", fontSize: 13 }}>{c.text}</span>
                <div style={{ color: "#3D6D9E", fontSize: 10, marginTop: 3, fontWeight: 500 }}>{ago(c.ts)}</div>
              </div>
            ))}
        </div>
      </div>
    </Overlay>
  );
}

/* ─── App Root ──────────────────────────────────────────────────────────────── */
export default function App() {
  const [arts, setArts] = useState(loadArts);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [showDash, setShowDash] = useState(false);
  const [showDownloads, setShowDownloads] = useState(false);
  const [detail, setDetail] = useState(null);
  const [visitor, setVisitor] = useState(() => localStorage.getItem("pg_visitor") || "");
  const [needName, setNeedName] = useState(!localStorage.getItem("pg_visitor"));
  const [scrolled, setScrolled] = useState(false);
  const [filter, setFilter] = useState("All");
  const [toast, setToast] = useState(null);
  const { w, bp, cols } = useBreakpoint();

  useEffect(() => saveArts(arts), [arts]);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const updatePost = useCallback(u => { setArts(p => p.map(a => a.id === u.id ? u : a)); setDetail(d => d?.id === u.id ? u : d); }, []);
  const deletePost = useCallback(id => { if (confirm("Delete this artwork?")) setArts(p => p.filter(a => a.id !== id)); }, []);
  const saveName = n => { const name = n || "Visitor"; setVisitor(name); localStorage.setItem("pg_visitor", name); setNeedName(false); };
  const showToast = (msg, color = "#22C55E") => setToast({ msg, color, key: Date.now() });

  const mediums = ["All", ...Array.from(new Set(arts.map(a => a.medium).filter(Boolean)))];
  const filtered = filter === "All" ? arts : arts.filter(a => a.medium === filter);
  const maxW = cols >= 3 ? 1360 : 900;
  const sidePad = bp === "mobile" ? "0px" : "24px";
  const dlCount = loadDownloads().length;

  return (
    <div style={{ minHeight: "100vh", background: "#020B18", color: "#E8F3FF", fontFamily: "'Inter',sans-serif", position: "relative" }}>
      <WebCanvas />

      {needName && <NamePrompt onDone={saveName} />}
      {toast && <Toast key={toast.key} msg={toast.msg} color={toast.color} onDone={() => setToast(null)} />}

      {/* ══ HEADER ══════════════════════════════════════════════════════════════ */}
      <header style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, background: scrolled ? "rgba(2,11,24,.96)" : "transparent", backdropFilter: scrolled ? "blur(22px)" : "none", borderBottom: scrolled ? "1px solid rgba(30,79,194,.2)" : "1px solid transparent", transition: "all .3s" }}>
        <div style={{ maxWidth: maxW, margin: "0 auto", padding: `13px ${bp === "mobile" ? "14px" : "24px"}`, display: "flex", alignItems: "center", gap: 12, justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Orb size={bp === "mobile" ? 32 : 38} />
            <div>
              <div style={{ fontFamily: "'Cinzel',serif", fontSize: bp === "mobile" ? 15 : 19, letterSpacing: 4, lineHeight: 1 }}>
                <span style={{ color: "#60A5FA" }}>PUTRAN</span>
                <span style={{ color: "#E8F3FF" }}> ARTS</span>
              </div>
              {bp === "desktop" && <div style={{ fontSize: 9, color: "#3D6D9E", letterSpacing: 4, textTransform: "uppercase", marginTop: 3, fontWeight: 600 }}>Gallery</div>}
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {/* Downloads */}
            <button className="ihover" onClick={() => setShowDownloads(true)} title="My Downloads"
              style={{ background: dlCount > 0 ? "rgba(74,222,128,.09)" : "transparent", border: `1px solid ${dlCount > 0 ? "rgba(74,222,128,.28)" : "rgba(30,79,194,.18)"}`, color: dlCount > 0 ? "#4ADE80" : "#7BAFD4", padding: "7px 12px", borderRadius: 20, fontSize: 12, cursor: "pointer", fontFamily: "'Inter',sans-serif", display: "flex", alignItems: "center", gap: 6, fontWeight: 500 }}>
              ⬇{dlCount > 0 && <span style={{ background: "#22C55E", color: "#fff", borderRadius: "50%", width: 16, height: 16, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700 }}>{dlCount}</span>}
            </button>

            {isAdmin ? <>
              <button className="ihover" style={S.hBtn} onClick={() => setShowDash(true)}>{bp === "mobile" ? "📊" : "Analytics"}</button>
              <button className="ihover" style={{ ...S.hBtn, background: "rgba(30,79,194,.12)", borderColor: "rgba(30,79,194,.4)", color: "#93C5FD" }} onClick={() => setShowUpload(true)}>+ {bp !== "mobile" && "Publish"}</button>
              <button style={{ ...S.hBtn, color: "#5A8FCA", borderColor: "rgba(30,79,194,.12)" }} onClick={() => setIsAdmin(false)}>Exit</button>
            </> : (
              <button className="ihover" style={{ ...S.hBtn, background: "rgba(30,79,194,.1)", borderColor: "rgba(30,79,194,.3)" }} onClick={() => setShowLogin(true)}>{bp === "mobile" ? "⚙" : "Studio ⬡"}</button>
            )}
          </div>
        </div>
      </header>

      {/* ══ HERO ════════════════════════════════════════════════════════════════ */}
      <section style={{ paddingTop: 134, paddingBottom: 52, textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -100, left: "18%", width: 680, height: 520, background: "radial-gradient(ellipse,rgba(30,79,194,.08) 0%,transparent 68%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", top: 60, right: "10%", width: 480, height: 360, background: "radial-gradient(ellipse,rgba(99,57,210,.06) 0%,transparent 68%)", pointerEvents: "none" }} />
        <div style={{ position: "relative", zIndex: 1, animation: "fadeUp .8s ease both" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(30,79,194,.1)", border: "1px solid rgba(30,79,194,.28)", color: "#93C5FD", fontSize: 10, letterSpacing: 5, padding: "7px 22px", borderRadius: 20, marginBottom: 26, textTransform: "uppercase", fontWeight: 700 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#22D3EE", display: "inline-block" }} />
            Original Works · {arts.length} Pieces
          </div>
          <h1 style={{ fontFamily: "'Cinzel',serif", fontSize: `clamp(54px,12vw,110px)`, margin: "0 0 18px", fontWeight: 700, letterSpacing: 6, lineHeight: 1, background: "linear-gradient(135deg,#E8F3FF 0%,#93C5FD 40%,#C084FC 72%,#22D3EE 100%)", backgroundSize: "200% 200%", animation: "gradShift 6s ease infinite", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Gallery</h1>
          <p style={{ color: "#8BBCE8", fontSize: bp === "mobile" ? 14 : 16, maxWidth: 460, margin: "0 auto 28px", lineHeight: 1.8, fontWeight: 400 }}>
            A curated collection of original artworks — explore, feel, and connect with creativity across every medium.
          </p>
          {visitor && !needName && (
            <div style={{ display: "inline-block", background: "rgba(30,79,194,.08)", color: "#8BBCE8", padding: "8px 22px", borderRadius: 24, fontSize: 13, border: "1px solid rgba(30,79,194,.2)", fontWeight: 400 }}>
              Viewing as <strong style={{ color: "#93C5FD", fontWeight: 600 }}>{visitor}</strong>
            </div>
          )}
        </div>
      </section>

      {/* ══ FILTER BAR ══════════════════════════════════════════════════════════ */}
      <div style={{ maxWidth: maxW, margin: "0 auto", padding: `0 ${bp === "mobile" ? "14px" : sidePad} 26px`, display: "flex", gap: 8, overflowX: "auto", scrollbarWidth: "none" }}>
        {mediums.map(m => {
          const mc = m === "All" ? { c: "#60A5FA", bg: "rgba(96,165,250,.1)", bd: "rgba(96,165,250,.3)" } : getMC(m);
          const active = filter === m;
          return (
            <button key={m} className="ihover" onClick={() => setFilter(m)} style={{ whiteSpace: "nowrap", padding: "7px 18px", borderRadius: 20, fontSize: 12, fontFamily: "'Inter',sans-serif", fontWeight: active ? 700 : 500, background: active ? mc.bg : "rgba(30,79,194,.05)", border: `1px solid ${active ? mc.bd : "rgba(30,79,194,.15)"}`, color: active ? mc.c : "#7BAFD4", cursor: "pointer", transition: "all .2s", boxShadow: active ? `0 0 16px ${mc.c}22` : "none" }}>{m}</button>
          );
        })}
      </div>

      {/* ══ GRID ════════════════════════════════════════════════════════════════ */}
      <main style={{ maxWidth: maxW, margin: "0 auto", padding: `0 ${sidePad} 100px`, display: "grid", gridTemplateColumns: `repeat(${cols},1fr)`, gap: bp === "mobile" ? 0 : 18 }}>
        {filtered.map((p, i) => (
          <div key={p.id} style={{ animation: `fadeUp .52s ease ${i * .07}s both`, ...(bp === "mobile" ? { borderBottom: "1px solid rgba(30,79,194,.1)" } : {}) }}>
            <ArtCard post={p} isAdmin={isAdmin} visitorName={visitor} onUpdate={updatePost} onDelete={deletePost} onOpen={setDetail} cols={cols} onToast={showToast} />
          </div>
        ))}
        {filtered.length === 0 && (
          <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "90px 20px" }}>
            <div style={{ fontSize: 56, marginBottom: 18, animation: "floatY 3s ease-in-out infinite" }}>🎨</div>
            <p style={{ fontFamily: "'Cinzel',serif", fontSize: 24, color: "#7BAFD4", fontWeight: 600 }}>No artworks found</p>
            <p style={{ color: "#5A8FCA", fontSize: 14, marginTop: 10, fontWeight: 400 }}>Try selecting a different medium above.</p>
            {isAdmin && <button className="ihover" style={{ ...S.primaryBtn, maxWidth: 200, margin: "24px auto 0", display: "block" }} onClick={() => setShowUpload(true)}>Publish First</button>}
          </div>
        )}
      </main>

      {/* ══ FOOTER ══════════════════════════════════════════════════════════════ */}
      <footer style={{ textAlign: "center", padding: "50px 20px 72px", borderTop: "1px solid rgba(30,79,194,.1)", position: "relative" }}>
        <div style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: 360, height: 1, background: "linear-gradient(to right,transparent,rgba(30,79,194,.45),transparent)" }} />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, marginBottom: 14 }}>
          <Orb size={28} />
          <span style={{ fontFamily: "'Cinzel',serif", fontSize: 15, color: "#4A7AB0", letterSpacing: 5, fontWeight: 600 }}>PUTRAN ARTS</span>
        </div>
        <div style={{ fontSize: 11, color: "#2D5280", letterSpacing: 2, textTransform: "uppercase", fontWeight: 600 }}>© {new Date().getFullYear()} All Rights Reserved</div>
      </footer>

      {/* ══ MODALS ══════════════════════════════════════════════════════════════ */}
      {showLogin && <LoginModal onLogin={() => { setIsAdmin(true); setShowLogin(false); }} onClose={() => setShowLogin(false)} />}
      {showUpload && isAdmin && <UploadModal onUpload={a => setArts(p => [a, ...p])} onClose={() => setShowUpload(false)} />}
      {showDash && <Dashboard arts={arts} onClose={() => setShowDash(false)} />}
      {showDownloads && <DownloadsModal onClose={() => setShowDownloads(false)} />}
      {detail && <DetailView post={detail} isAdmin={isAdmin} visitorName={visitor} onUpdate={updatePost} onClose={() => setDetail(null)} onToast={showToast} />}
    </div>
  );
}

/* ─── Style Tokens ──────────────────────────────────────────────────────────── */
const S = {
  modal: { background: "linear-gradient(170deg,#06111E,#030B18)", border: "1px solid rgba(30,79,194,.22)", borderRadius: 20, padding: "34px 28px", width: "90%", maxWidth: 390, position: "relative", boxShadow: "0 0 60px rgba(30,79,194,.12),0 0 120px rgba(99,57,210,.06),inset 0 1px 0 rgba(255,255,255,.03)" },
  modalH: { fontFamily: "'Cinzel',serif", fontSize: 25, color: "#F0F8FF", fontWeight: 700, textAlign: "center", margin: "0 0 4px", letterSpacing: 1 },
  label: { display: "block", fontSize: 11, color: "#7BAFD4", letterSpacing: 1, textTransform: "uppercase", marginBottom: 6, fontWeight: 700 },
  inp: { width: "100%", background: "rgba(30,79,194,.07)", border: "1px solid rgba(30,79,194,.22)", borderRadius: 10, padding: "11px 14px", color: "#E8F3FF", fontSize: 14, marginBottom: 14, transition: "border-color .2s", fontFamily: "'Inter',sans-serif", fontWeight: 400 },
  primaryBtn: { width: "100%", background: "linear-gradient(135deg,#1D4ED8 0%,#6339D2 100%)", border: "none", borderRadius: 11, padding: "13px", color: "#fff", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "'Inter',sans-serif", marginBottom: 10, display: "block", boxShadow: "0 4px 22px rgba(29,78,216,.38),0 2px 8px rgba(99,57,210,.22)", letterSpacing: .2 },
  outlineBtn: { width: "100%", background: "rgba(30,79,194,.06)", border: "1px dashed rgba(30,79,194,.38)", borderRadius: 10, padding: "11px 14px", color: "#93C5FD", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "'Inter',sans-serif", display: "block", textAlign: "center" },
  ghostLink: { width: "100%", background: "transparent", border: "none", color: "#6B9FCA", fontSize: 13, cursor: "pointer", padding: "8px", fontFamily: "'Inter',sans-serif", textAlign: "center", display: "block", marginTop: 2, fontWeight: 500 },
  hBtn: { background: "transparent", border: "1px solid rgba(30,79,194,.22)", color: "#93C5FD", padding: "7px 15px", borderRadius: 20, fontSize: 12, cursor: "pointer", fontFamily: "'Inter',sans-serif", transition: "all .2s", fontWeight: 600 },
  postBtn: { background: "linear-gradient(135deg,#1D4ED8,#6339D2)", border: "none", color: "#fff", borderRadius: 9, padding: "9px 18px", cursor: "pointer", fontSize: 12, fontFamily: "'Inter',sans-serif", fontWeight: 600, flexShrink: 0, boxShadow: "0 2px 12px rgba(29,78,216,.32)", letterSpacing: .2 },
  closeBtn: { position: "absolute", top: 12, right: 12, zIndex: 10, background: "rgba(2,11,24,.85)", border: "1px solid rgba(30,79,194,.25)", color: "#7BAFD4", cursor: "pointer", fontSize: 14, borderRadius: "50%", width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Inter',sans-serif" },
  sectionLbl: { color: "#7BAFD4", fontSize: 10, letterSpacing: 2.5, textTransform: "uppercase", marginBottom: 10, fontWeight: 700 },
};