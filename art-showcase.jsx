import { useState, useEffect, useRef, useCallback } from "react";

// ── Inject fonts + global CSS ─────────────────────────────────────────────────
const styleEl = document.createElement("style");
styleEl.textContent = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=Jost:wght@300;400;500;600&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { background: #060606; color: #e8e0d0; -webkit-font-smoothing: antialiased; scroll-behavior: smooth; }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: #0a0a0a; }
  ::-webkit-scrollbar-thumb { background: #2a2a2a; border-radius: 2px; }
  input::placeholder { color: #444; }
  textarea::placeholder { color: #444; }
  @keyframes shimmer {
    0% { background-position: -400% 0; }
    100% { background-position: 400% 0; }
  }
  @keyframes pulseDot {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.4; transform: scale(0.7); }
  }
  @keyframes heartPop {
    0%   { opacity: 0; transform: scale(0.3); }
    25%  { opacity: 1; transform: scale(1.4); }
    60%  { opacity: 1; transform: scale(1.0); }
    100% { opacity: 0; transform: scale(1.1); }
  }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(20px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes glowRing {
    0%, 100% { box-shadow: 0 0 0 2px rgba(212,175,105,0.3); }
    50%       { box-shadow: 0 0 0 4px rgba(212,175,105,0.7); }
  }
  @keyframes rotateSlow {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }
  @keyframes float {
    0%, 100% { transform: translateY(0); }
    50%       { transform: translateY(-8px); }
  }
`;
if (!document.head.querySelector("style[data-showcase]")) {
  styleEl.setAttribute("data-showcase","1");
  document.head.appendChild(styleEl);
}

// ── Particle Canvas ───────────────────────────────────────────────────────────
function ParticleCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    let W, H, raf;
    const resize = () => { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);

    const N = 90;
    const pts = Array.from({length: N}, () => ({
      x: Math.random()*W, y: Math.random()*H,
      vx: (Math.random()-0.5)*0.35, vy: (Math.random()-0.5)*0.35,
      r: Math.random()*1.6+0.4, a: Math.random()*0.55+0.05,
    }));

    const draw = () => {
      ctx.clearRect(0,0,W,H);
      pts.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fillStyle = `rgba(212,175,105,${p.a})`; ctx.fill();
      });
      for (let i=0;i<N;i++) for (let j=i+1;j<N;j++) {
        const dx=pts[i].x-pts[j].x, dy=pts[i].y-pts[j].y;
        const d=Math.sqrt(dx*dx+dy*dy);
        if (d<110) {
          ctx.beginPath(); ctx.moveTo(pts[i].x,pts[i].y); ctx.lineTo(pts[j].x,pts[j].y);
          ctx.strokeStyle=`rgba(212,175,105,${0.06*(1-d/110)})`; ctx.lineWidth=0.5; ctx.stroke();
        }
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize",resize); };
  }, []);
  return <canvas ref={ref} style={{position:"fixed",inset:0,zIndex:0,pointerEvents:"none"}} />;
}

// ── Data / helpers ────────────────────────────────────────────────────────────
const ADMIN = { u:"artist", p:"studio2024" };
const uid = () => Math.random().toString(36).slice(2,10);
const ago = ts => {
  const d = Date.now()-ts;
  if(d<60000) return "just now";
  if(d<3600000) return `${Math.floor(d/60000)}m ago`;
  if(d<86400000) return `${Math.floor(d/3600000)}h ago`;
  return `${Math.floor(d/86400000)}d ago`;
};

const SEED = [
  { id:"s1", title:"Whispers of Gold", medium:"Oil on Canvas", year:"2024",
    url:"https://images.unsplash.com/photo-1547891654-e66ed7ebb968?w=900&q=85",
    likes:142, comments:[
      {id:"c1",user:"Luna",text:"This piece is absolutely breathtaking!",likes:12,hidden:false,ts:Date.now()-3600000},
      {id:"c2",user:"Marco",text:"The texture and depth here is unreal.",likes:7,hidden:false,ts:Date.now()-7200000},
    ]},
  { id:"s2", title:"Fractured Light", medium:"Digital Art", year:"2024",
    url:"https://images.unsplash.com/photo-1549490349-8643362247b5?w=900&q=85",
    likes:98, comments:[
      {id:"c3",user:"Zara",text:"The colours speak to my soul.",likes:5,hidden:false,ts:Date.now()-1800000},
    ]},
  { id:"s3", title:"Solitude", medium:"Watercolour", year:"2023",
    url:"https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=900&q=85",
    likes:211, comments:[]},
  { id:"s4", title:"Urban Reverie", medium:"Acrylic", year:"2023",
    url:"https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=900&q=85",
    likes:76, comments:[
      {id:"c4",user:"Kai",text:"The contrast is magnificent.",likes:3,hidden:false,ts:Date.now()-900000},
    ]},
  { id:"s5", title:"Eternal Bloom", medium:"Photography", year:"2024",
    url:"https://images.unsplash.com/photo-1504700610630-ac6aba3536d3?w=900&q=85",
    likes:189, comments:[]},
  { id:"s6", title:"The Void Speaks", medium:"Mixed Media", year:"2024",
    url:"https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=900&q=85",
    likes:64, comments:[]},
];

function loadArts() {
  try { const s = localStorage.getItem("sc_arts"); return s ? JSON.parse(s) : SEED; } catch { return SEED; }
}
function saveArts(a) { try { localStorage.setItem("sc_arts", JSON.stringify(a)); } catch {} }

// ── Name Prompt ───────────────────────────────────────────────────────────────
function NamePrompt({ onDone }) {
  const [name, setName] = useState("");
  return (
    <div style={S.overlay}>
      <div style={S.modal}>
        <div style={{fontSize:42,textAlign:"center",marginBottom:12,animation:"float 3s ease-in-out infinite"}}>✦</div>
        <h2 style={S.modalTitle}>Welcome</h2>
        <p style={S.modalSub}>Enter your name to join the conversation</p>
        <input style={S.inp} placeholder="Your name" value={name} onChange={e=>setName(e.target.value)}
          onKeyDown={e=>e.key==="Enter"&&onDone(name.trim()||"Visitor")} autoFocus />
        <button style={S.goldBtn} onClick={()=>onDone(name.trim()||"Visitor")}>Continue →</button>
        <button style={S.ghostBtn2} onClick={()=>onDone("Anonymous")}>Browse anonymously</button>
      </div>
    </div>
  );
}

// ── Login Modal ───────────────────────────────────────────────────────────────
function LoginModal({ onLogin, onClose }) {
  const [u,setU]=useState(""); const [p,setP]=useState(""); const [err,setErr]=useState("");
  const attempt = () => {
    if(u===ADMIN.u && p===ADMIN.p) onLogin();
    else setErr("Invalid credentials. Try again.");
  };
  return (
    <div style={S.overlay} onClick={onClose}>
      <div style={S.modal} onClick={e=>e.stopPropagation()}>
        <div style={S.modalGlow}/>
        <h2 style={S.modalTitle}>Studio Access</h2>
        <p style={S.modalSub}>Artist's private portal</p>
        <input style={S.inp} placeholder="Username" value={u} onChange={e=>setU(e.target.value)} autoFocus />
        <input style={S.inp} type="password" placeholder="Password" value={p} onChange={e=>setP(e.target.value)}
          onKeyDown={e=>e.key==="Enter"&&attempt()} />
        {err && <p style={{color:"#ff6b6b",fontSize:12,marginBottom:8,textAlign:"center"}}>{err}</p>}
        <button style={S.goldBtn} onClick={attempt}>Enter Studio</button>
        <button style={S.ghostBtn2} onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
}

// ── Upload Modal ──────────────────────────────────────────────────────────────
function UploadModal({ onUpload, onClose }) {
  const [title,setTitle]=useState(""); const [medium,setMedium]=useState("");
  const [year,setYear]=useState(String(new Date().getFullYear()));
  const [url,setUrl]=useState(""); const [preview,setPreview]=useState(null);
  const fileRef=useRef();

  const handleFile=e=>{
    const f=e.target.files[0]; if(!f) return;
    const reader=new FileReader(); reader.onload=ev=>{ setPreview(ev.target.result); setUrl(""); };
    reader.readAsDataURL(f);
  };

  const publish = () => {
    const src = preview || url;
    if(!title||!src) return;
    onUpload({id:uid(),title,medium,year,url:src,likes:0,comments:[]});
    onClose();
  };

  return (
    <div style={S.overlay} onClick={onClose}>
      <div style={{...S.modal,maxWidth:460,width:"92%"}} onClick={e=>e.stopPropagation()}>
        <h2 style={S.modalTitle}>Publish Artwork</h2>
        <input style={S.inp} placeholder="Title *" value={title} onChange={e=>setTitle(e.target.value)} />
        <input style={S.inp} placeholder="Medium (e.g. Oil on Canvas)" value={medium} onChange={e=>setMedium(e.target.value)} />
        <input style={S.inp} placeholder="Year" value={year} onChange={e=>setYear(e.target.value)} />
        <input style={S.inp} placeholder="Image URL (or upload below)" value={url} onChange={e=>{setUrl(e.target.value);setPreview(null);}} />
        <button style={{...S.goldBtn,background:"#111",color:"#D4AF69",border:"1px dashed rgba(212,175,105,0.4)"}}
          onClick={()=>fileRef.current.click()}>
          {preview ? "✓ Image selected" : "⬆ Upload from device"}
        </button>
        <input ref={fileRef} type="file" accept="image/*" style={{display:"none"}} onChange={handleFile} />
        {(preview||url) && <img src={preview||url} alt="preview" style={{width:"100%",borderRadius:8,marginBottom:10,maxHeight:180,objectFit:"cover"}} />}
        <button style={{...S.goldBtn,opacity:(!title||((!url&&!preview)))?0.4:1}} onClick={publish}>Publish</button>
        <button style={S.ghostBtn2} onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
}

// ── Comment Section ───────────────────────────────────────────────────────────
function Comments({ post, isAdmin, visitorName, onChange }) {
  const [text,setText]=useState(""); const [guestName,setGuestName]=useState(visitorName||"");
  const [expanded,setExpanded]=useState(false);

  const addComment = () => {
    if(!text.trim()) return;
    const c={id:uid(),user:guestName.trim()||"Anonymous",text:text.trim(),likes:0,hidden:false,ts:Date.now()};
    onChange({...post,comments:[...post.comments,c]});
    setText("");
  };

  const likeC = id => {
    const k=`cl_${post.id}_${id}`, had=localStorage.getItem(k);
    if(had) localStorage.removeItem(k); else localStorage.setItem(k,"1");
    onChange({...post,comments:post.comments.map(c=>c.id===id?{...c,likes:c.likes+(had?-1:1)}:c)});
  };

  const hideC  = id => onChange({...post,comments:post.comments.map(c=>c.id===id?{...c,hidden:!c.hidden}:c)});
  const delC   = id => onChange({...post,comments:post.comments.filter(c=>c.id!==id)});

  const visible = post.comments.filter(c=>isAdmin||!c.hidden);
  const shown   = expanded ? visible : visible.slice(0,2);

  return (
    <div style={{padding:"0 16px 16px"}}>
      {!expanded && visible.length>2 &&
        <button style={S.ghostLinkBtn} onClick={()=>setExpanded(true)}>View all {visible.length} comments</button>}
      {shown.map(c=>(
        <div key={c.id} style={{marginBottom:8,opacity:c.hidden?0.35:1,transition:"opacity 0.2s"}}>
          <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:6}}>
            <div style={{flex:1,lineHeight:1.5}}>
              <span style={S.cUser}>{c.user} </span>
              <span style={S.cText}>{c.hidden&&isAdmin?"[Hidden] ":""}{c.text}</span>
            </div>
            <div style={{display:"flex",alignItems:"center",gap:6,flexShrink:0,marginTop:2}}>
              <button style={S.tinyBtn} onClick={()=>likeC(c.id)}>♥{c.likes>0&&` ${c.likes}`}</button>
              {isAdmin&&<>
                <button style={{...S.tinyBtn,color:"#666"}} onClick={()=>hideC(c.id)}>{c.hidden?"👁":"🚫"}</button>
                <button style={{...S.tinyBtn,color:"#ff6b6b"}} onClick={()=>delC(c.id)}>✕</button>
              </>}
            </div>
          </div>
          <div style={{fontSize:10,color:"#3a3a3a",marginTop:1,paddingLeft:0}}>{ago(c.ts)}</div>
        </div>
      ))}
      {expanded&&visible.length>2&&
        <button style={S.ghostLinkBtn} onClick={()=>setExpanded(false)}>Show less</button>}

      <div style={{display:"flex",gap:7,marginTop:10,flexWrap:"wrap"}}>
        {!visitorName&&!isAdmin&&
          <input style={{...S.inp,flex:"0 0 90px",marginBottom:0,fontSize:12,padding:"8px 10px"}}
            placeholder="Name" value={guestName} onChange={e=>setGuestName(e.target.value)} />}
        <input style={{...S.inp,flex:1,marginBottom:0,minWidth:0,fontSize:13,padding:"8px 12px"}}
          placeholder="Add a comment…" value={text} onChange={e=>setText(e.target.value)}
          onKeyDown={e=>e.key==="Enter"&&addComment()} />
        <button style={S.postBtn} onClick={addComment}>Post</button>
      </div>
    </div>
  );
}

// ── Art Card ──────────────────────────────────────────────────────────────────
function ArtCard({ post, isAdmin, visitorName, onUpdate, onDelete, onOpen }) {
  const [loaded,setLoaded]=useState(false);
  const lastTap=useRef(0);
  const [heart,setHeart]=useState(false);
  const [liked,setLiked]=useState(!!localStorage.getItem(`lk_${post.id}`));

  const toggleLike=()=>{
    const k=`lk_${post.id}`, next=!liked;
    setLiked(next); if(next) localStorage.setItem(k,"1"); else localStorage.removeItem(k);
    onUpdate({...post,likes:post.likes+(next?1:-1)});
  };

  const dblTap=()=>{
    const now=Date.now();
    if(now-lastTap.current<320){ if(!liked) toggleLike(); setHeart(true); setTimeout(()=>setHeart(false),900); }
    lastTap.current=now;
  };

  const download=()=>{ const a=document.createElement("a"); a.href=post.url; a.download=post.title; a.target="_blank"; a.click(); };

  return (
    <div style={S.card}>
      {/* Header */}
      <div style={S.cardHead}>
        <div style={S.ring}><div style={S.ringInner}>✦</div></div>
        <div>
          <div style={S.artistName}>The Artist</div>
          <div style={S.artMeta}>{post.medium}{post.medium&&post.year?" · ":""}{post.year}</div>
        </div>
        {isAdmin&&<button style={{...S.tinyBtn,marginLeft:"auto",color:"#ff6b6b",fontSize:15}} onClick={()=>onDelete(post.id)}>✕</button>}
      </div>

      {/* Image */}
      <div style={{position:"relative",cursor:"pointer"}} onClick={dblTap}>
        {!loaded&&<div style={S.skeleton}/>}
        <img src={post.url} alt={post.title}
          style={{...S.cardImg,opacity:loaded?1:0}}
          onLoad={()=>setLoaded(true)}
          onDoubleClick={()=>onOpen(post)}
          onClick={e=>{ if(e.detail>=2) onOpen(post); }}
        />
        {heart&&<div style={S.heartOverlay}>❤️</div>}
        {/* Expand button */}
        <button style={S.expandBtn} onClick={e=>{e.stopPropagation();onOpen(post);}}>⛶</button>
      </div>

      {/* Actions */}
      <div style={S.actions}>
        <button style={{...S.actBtn,color:liked?"#ff6b6b":"#D4AF69"}} onClick={toggleLike}>
          {liked?"♥":"♡"} <span style={{fontSize:13}}>{post.likes}</span>
        </button>
        <button style={S.actBtn} onClick={()=>onOpen(post)}>
          💬 <span style={{fontSize:13}}>{post.comments.filter(c=>!c.hidden).length}</span>
        </button>
        <button style={{...S.actBtn,marginLeft:"auto",fontSize:16}} onClick={download} title="Download">⬇</button>
      </div>

      {/* Title */}
      <div style={S.cardTitle}>{post.title}</div>

      {/* Comments */}
      <Comments post={post} isAdmin={isAdmin} visitorName={visitorName} onChange={onUpdate}/>
    </div>
  );
}

// ── Detail View ───────────────────────────────────────────────────────────────
function DetailView({ post, isAdmin, visitorName, onUpdate, onClose }) {
  const [lp,setLp]=useState(post);
  const [liked,setLiked]=useState(!!localStorage.getItem(`lk_${post.id}`));
  useEffect(()=>setLp(post),[post]);

  const toggleLike=()=>{
    const k=`lk_${post.id}`, next=!liked;
    setLiked(next); if(next) localStorage.setItem(k,"1"); else localStorage.removeItem(k);
    const u={...lp,likes:lp.likes+(next?1:-1)}; setLp(u); onUpdate(u);
  };
  const download=()=>{ const a=document.createElement("a"); a.href=lp.url; a.download=lp.title; a.target="_blank"; a.click(); };
  const handleCom=u=>{ setLp(u); onUpdate(u); };

  const isMobile=window.innerWidth<768;
  return (
    <div style={S.overlay} onClick={onClose}>
      <div style={{...S.detailBox,flexDirection:isMobile?"column":"row"}} onClick={e=>e.stopPropagation()}>
        <button style={S.closeBtn} onClick={onClose}>✕</button>
        <div style={{flex:"0 0 58%",background:"#000",display:"flex",alignItems:"center",justifyContent:"center",minHeight:isMobile?260:0}}>
          <img src={lp.url} alt={lp.title} style={{maxWidth:"100%",maxHeight:isMobile?280:"100%",objectFit:"contain"}} />
        </div>
        <div style={{flex:1,display:"flex",flexDirection:"column",overflowY:"auto"}}>
          <div style={S.cardHead}>
            <div style={S.ring}><div style={S.ringInner}>✦</div></div>
            <div>
              <div style={S.artistName}>The Artist</div>
              <div style={S.artMeta}>{lp.medium} · {lp.year}</div>
            </div>
          </div>
          <div style={{padding:"0 16px 8px",fontFamily:"'Cormorant Garamond',serif",fontSize:20,color:"#D4AF69",letterSpacing:0.5}}>{lp.title}</div>
          <div style={{flex:1,overflowY:"auto"}}>
            <Comments post={lp} isAdmin={isAdmin} visitorName={visitorName} onChange={handleCom}/>
          </div>
          <div style={{borderTop:"1px solid #141414",padding:"12px 16px",display:"flex",gap:6}}>
            <button style={{...S.actBtn,color:liked?"#ff6b6b":"#D4AF69"}} onClick={toggleLike}>{liked?"♥":"♡"} {lp.likes}</button>
            <button style={{...S.actBtn,marginLeft:"auto"}} onClick={download}>⬇ Download</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Admin Dashboard ───────────────────────────────────────────────────────────
function Dashboard({ arts, onClose }) {
  const totalLikes=arts.reduce((s,a)=>s+a.likes,0);
  const totalComments=arts.reduce((s,a)=>s+a.comments.length,0);
  const top=[...arts].sort((a,b)=>b.likes-a.likes)[0];
  const recent=arts.flatMap(a=>a.comments.map(c=>({...c,artTitle:a.title}))).sort((a,b)=>b.ts-a.ts).slice(0,12);

  return (
    <div style={S.overlay} onClick={onClose}>
      <div style={{...S.modal,maxWidth:520,width:"93%",maxHeight:"85vh",overflowY:"auto"}} onClick={e=>e.stopPropagation()}>
        <button style={S.closeBtn} onClick={onClose}>✕</button>
        <h2 style={S.modalTitle}>Studio Analytics</h2>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:20}}>
          {[["Artworks",arts.length,"🎨"],["Likes",totalLikes,"♥"],["Comments",totalComments,"💬"]].map(([l,v,i])=>(
            <div key={l} style={S.statCard}>
              <div style={{fontSize:20}}>{i}</div>
              <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:26,color:"#D4AF69"}}>{v}</div>
              <div style={{fontSize:10,color:"#555",textTransform:"uppercase",letterSpacing:1}}>{l}</div>
            </div>
          ))}
        </div>
        {top&&(
          <div style={{marginBottom:16}}>
            <div style={S.sectionLabel}>Most Loved</div>
            <div style={{display:"flex",alignItems:"center",gap:12,background:"#0f0f0f",border:"1px solid #1a1a1a",borderRadius:10,padding:12}}>
              <img src={top.url} alt={top.title} style={{width:52,height:52,borderRadius:8,objectFit:"cover"}} />
              <div>
                <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:18,color:"#D4AF69"}}>{top.title}</div>
                <div style={{color:"#888",fontSize:12}}>♥ {top.likes} · 💬 {top.comments.length}</div>
              </div>
            </div>
          </div>
        )}
        <div style={S.sectionLabel}>Recent Comments</div>
        <div style={{maxHeight:200,overflowY:"auto"}}>
          {recent.length===0&&<p style={{color:"#444",fontSize:13,padding:"8px 0"}}>No comments yet.</p>}
          {recent.map((c,i)=>(
            <div key={i} style={{padding:"8px 0",borderBottom:"1px solid #111"}}>
              <span style={{color:"#D4AF69",fontSize:13}}>{c.user}</span>
              <span style={{color:"#555",fontSize:12}}> on <em style={{color:"#888"}}>{c.artTitle}</em>: </span>
              <span style={{color:"#bbb",fontSize:13}}>{c.text}</span>
              <div style={{color:"#333",fontSize:10,marginTop:2}}>{ago(c.ts)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── App Root ──────────────────────────────────────────────────────────────────
export default function App() {
  const [arts,setArts]       = useState(loadArts);
  const [isAdmin,setIsAdmin] = useState(false);
  const [showLogin,setShowLogin]   = useState(false);
  const [showUpload,setShowUpload] = useState(false);
  const [showDash,setShowDash]     = useState(false);
  const [detail,setDetail]         = useState(null);
  const [visitor,setVisitor]       = useState(()=>localStorage.getItem("sc_visitor")||"");
  const [needName,setNeedName]     = useState(!localStorage.getItem("sc_visitor"));
  const [scrolled,setScrolled]     = useState(false);

  useEffect(()=>saveArts(arts),[arts]);

  useEffect(()=>{
    const fn=()=>setScrolled(window.scrollY>60);
    window.addEventListener("scroll",fn); return ()=>window.removeEventListener("scroll",fn);
  },[]);

  const updatePost=useCallback(u=>{ setArts(p=>p.map(a=>a.id===u.id?u:a)); setDetail(d=>d?.id===u.id?u:d); },[]);
  const deletePost=useCallback(id=>{ if(confirm("Delete this artwork?")) setArts(p=>p.filter(a=>a.id!==id)); },[]);

  const saveName=n=>{ const name=n||"Visitor"; setVisitor(name); localStorage.setItem("sc_visitor",name); setNeedName(false); };

  return (
    <div style={{minHeight:"100vh",background:"#060606",color:"#e8e0d0",fontFamily:"'Jost',sans-serif",position:"relative"}}>
      <ParticleCanvas />

      {needName && <NamePrompt onDone={saveName} />}

      {/* ── Header ── */}
      <header style={{
  ...S.header,
  background: scrolled ? "rgba(6,6,6,0.96)" : "transparent",
  backdropFilter: scrolled ? "blur(24px)" : "none",
  borderBottom: scrolled ? "1px solid #141414" : "1px solid transparent"
}}>
  <div style={S.headerInner}>

    {/* Logo */}
    <div style={S.logo}>
      <span style={{
        animation:"pulseDot 2.5s ease-in-out infinite",
        display:"inline-block"
      }}>✦</span>

      <span>
        <span style={{ color: "#D4AF69" }}>PUTRAN</span>
        <span style={{ color: "#ffffff", marginLeft: 4 }}>ARTS</span>
      </span>
    </div>

    {/* Buttons */}
    <div style={{display:"flex",gap:8,alignItems:"center"}}>
      {isAdmin ? <>
        <button style={S.hBtn} onClick={()=>setShowDash(true)}>Analytics</button>
        <button style={{...S.hBtn,...S.hBtnGold}} onClick={()=>setShowUpload(true)}>+ Publish</button>
        <button style={{...S.hBtn,color:"#555"}} onClick={()=>setIsAdmin(false)}>Exit</button>
      </> : (
        <button style={S.hBtn} onClick={()=>setShowLogin(true)}>Studio ⬡</button>
      )}
    </div>

  </div>
</header>

      {/* ── Hero ── */}
      <section style={S.hero}>
        <div style={S.heroBlob1}/><div style={S.heroBlob2}/>
        <div style={{position:"relative",zIndex:1,textAlign:"center",animation:"fadeUp 0.8s ease both"}}>
          <div style={S.heroPill}>Original Works</div>
          <h1 style={S.heroH1}>Gallery</h1>
          <p style={S.heroP}>A curated collection of original artworks — explore, feel, and connect.</p>
          {visitor&&!needName&&(
            <div style={S.visitorTag}>Viewing as <strong style={{color:"#D4AF69"}}>{visitor}</strong></div>
          )}
        </div>
      </section>

      {/* ── Feed ── */}
      <main style={S.feed}>
        {arts.map((p,i)=>(
          <div key={p.id} style={{animation:`fadeUp 0.5s ease ${i*0.07}s both`}}>
            <ArtCard post={p} isAdmin={isAdmin} visitorName={visitor}
              onUpdate={updatePost} onDelete={deletePost} onOpen={setDetail}/>
          </div>
        ))}
        {arts.length===0&&(
          <div style={{textAlign:"center",padding:"80px 20px",color:"#333"}}>
            <div style={{fontSize:52,marginBottom:16,animation:"float 3s ease-in-out infinite"}}>✦</div>
            <p style={{fontFamily:"'Cormorant Garamond',serif",fontSize:26,color:"#D4AF69"}}>No artworks yet</p>
            {isAdmin&&<button style={{...S.goldBtn,maxWidth:200,margin:"20px auto 0"}} onClick={()=>setShowUpload(true)}>Publish First</button>}
          </div>
        )}
      </main>

      {/* ── Footer ── */}
      <footer style={S.footer}>
        <div style={{fontSize:26,color:"#D4AF69",marginBottom:8}}>✦</div>
        <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:18,color:"#444",letterSpacing:4}}>ARTISTRY</div>
        <div style={{fontSize:11,color:"#2a2a2a",marginTop:8,letterSpacing:1}}>© {new Date().getFullYear()} ALL RIGHTS RESERVED</div>
      </footer>

      {/* ── Modals ── */}
      {showLogin   && <LoginModal onLogin={()=>{setIsAdmin(true);setShowLogin(false);}} onClose={()=>setShowLogin(false)}/>}
      {showUpload && isAdmin && <UploadModal onUpload={a=>setArts(p=>[a,...p])} onClose={()=>setShowUpload(false)}/>}
      {showDash    && <Dashboard arts={arts} onClose={()=>setShowDash(false)}/>}
      {detail      && <DetailView post={detail} isAdmin={isAdmin} visitorName={visitor} onUpdate={updatePost} onClose={()=>setDetail(null)}/>}
    </div>
  );
}

// ── Style tokens ──────────────────────────────────────────────────────────────
const S = {
  overlay: {position:"fixed",inset:0,background:"rgba(0,0,0,0.88)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",backdropFilter:"blur(10px)"},
  modal: {background:"#0d0d0d",border:"1px solid #1e1e1e",borderRadius:16,padding:"32px 28px",width:"90%",maxWidth:380,position:"relative",boxShadow:"0 0 80px rgba(212,175,105,0.07)"},
  modalGlow: {position:"absolute",top:-100,left:"50%",transform:"translateX(-50%)",width:340,height:220,background:"radial-gradient(ellipse,rgba(212,175,105,0.1) 0%,transparent 70%)",pointerEvents:"none"},
  modalTitle: {fontFamily:"'Cormorant Garamond',serif",fontSize:30,color:"#D4AF69",fontWeight:400,letterSpacing:2,textAlign:"center",margin:"0 0 4px"},
  modalSub: {textAlign:"center",color:"#555",fontSize:13,margin:"0 0 22px"},
  inp: {width:"100%",background:"#111",border:"1px solid #1e1e1e",borderRadius:8,padding:"11px 14px",color:"#e8e0d0",fontSize:14,marginBottom:12,outline:"none",fontFamily:"'Jost',sans-serif",transition:"border-color 0.2s"},
  goldBtn: {width:"100%",background:"linear-gradient(135deg,#D4AF69,#a87d3e)",border:"none",borderRadius:8,padding:"12px",color:"#0d0d0d",fontSize:13,fontWeight:700,cursor:"pointer",letterSpacing:1.5,textTransform:"uppercase",fontFamily:"'Jost',sans-serif",marginBottom:8,display:"block"},
  ghostBtn2: {width:"100%",background:"transparent",border:"none",color:"#444",fontSize:13,cursor:"pointer",padding:"8px",fontFamily:"'Jost',sans-serif",letterSpacing:0.5},

  header: {position:"fixed",top:0,left:0,right:0,zIndex:100,transition:"all 0.3s"},
  headerInner: {maxWidth:620,margin:"0 auto",padding:"14px 18px",display:"flex",alignItems:"center",justifyContent:"space-between"},
  logo: {fontFamily:"'Cormorant Garamond',serif",fontSize:20,color:"#D4AF69",letterSpacing:7,fontWeight:600,display:"flex",alignItems:"center",gap:8},
  hBtn: {background:"transparent",border:"1px solid #222",color:"#D4AF69",padding:"7px 14px",borderRadius:20,fontSize:12,cursor:"pointer",fontFamily:"'Jost',sans-serif",letterSpacing:0.5,transition:"all 0.2s"},
  hBtnGold: {background:"rgba(212,175,105,0.08)",borderColor:"rgba(212,175,105,0.3)"},

  hero: {paddingTop:130,paddingBottom:60,textAlign:"center",position:"relative",overflow:"hidden"},
  heroBlob1: {position:"absolute",top:0,left:"25%",width:500,height:400,background:"radial-gradient(ellipse,rgba(212,175,105,0.055) 0%,transparent 70%)",pointerEvents:"none"},
  heroBlob2: {position:"absolute",top:60,right:"15%",width:350,height:300,background:"radial-gradient(ellipse,rgba(168,125,62,0.04) 0%,transparent 70%)",pointerEvents:"none"},
  heroPill: {display:"inline-block",background:"rgba(212,175,105,0.07)",border:"1px solid rgba(212,175,105,0.18)",color:"#D4AF69",fontSize:10,letterSpacing:5,padding:"5px 18px",borderRadius:20,textTransform:"uppercase",marginBottom:20},
  heroH1: {fontFamily:"'Cormorant Garamond',serif",fontSize:"clamp(58px,13vw,108px)",margin:"0 0 12px",color:"#e8e0d0",fontWeight:300,letterSpacing:10,lineHeight:1},
  heroP: {color:"#555",fontSize:15,maxWidth:340,margin:"0 auto 20px",lineHeight:1.75},
  visitorTag: {display:"inline-block",background:"rgba(255,255,255,0.03)",color:"#666",padding:"6px 18px",borderRadius:20,fontSize:12,border:"1px solid #1a1a1a"},

  feed: {maxWidth:620,margin:"0 auto",padding:"20px 0 80px",display:"flex",flexDirection:"column"},

  card: {background:"#090909",borderBottom:"1px solid #111",overflow:"hidden"},
  cardHead: {display:"flex",alignItems:"center",gap:12,padding:"12px 14px"},
  ring: {width:36,height:36,borderRadius:"50%",background:"linear-gradient(135deg,#D4AF69,#a87d3e)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,animation:"glowRing 3s ease-in-out infinite"},
  ringInner: {color:"#0d0d0d",fontSize:13,fontWeight:900},
  artistName: {fontSize:13,fontWeight:600,color:"#D4AF69",letterSpacing:0.3},
  artMeta: {fontSize:11,color:"#444",letterSpacing:0.2},
  skeleton: {position:"absolute",inset:0,background:"linear-gradient(90deg,#0d0d0d 25%,#161616 50%,#0d0d0d 75%)",backgroundSize:"400% 100%",animation:"shimmer 1.6s infinite",aspectRatio:"1/1"},
  cardImg: {width:"100%",display:"block",aspectRatio:"1/1",objectFit:"cover",transition:"opacity 0.4s"},
  heartOverlay: {position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:90,pointerEvents:"none",animation:"heartPop 0.9s ease-out forwards"},
  expandBtn: {position:"absolute",bottom:10,right:10,background:"rgba(0,0,0,0.55)",border:"1px solid rgba(255,255,255,0.1)",color:"#888",borderRadius:6,width:30,height:30,cursor:"pointer",fontSize:13,display:"flex",alignItems:"center",justifyContent:"center",backdropFilter:"blur(4px)"},
  actions: {display:"flex",alignItems:"center",padding:"6px 10px 2px",gap:4},
  actBtn: {background:"none",border:"none",color:"#D4AF69",cursor:"pointer",fontSize:18,padding:"6px 8px",display:"flex",alignItems:"center",gap:5,fontFamily:"'Jost',sans-serif",transition:"transform 0.15s"},
  cardTitle: {padding:"2px 16px 8px",fontFamily:"'Cormorant Garamond',serif",fontSize:17,color:"#e8e0d0",letterSpacing:0.3},

  cUser: {fontSize:13,fontWeight:600,color:"#D4AF69",marginRight:4},
  cText: {fontSize:13,color:"#999"},
  ghostLinkBtn: {background:"none",border:"none",color:"#555",cursor:"pointer",fontSize:12,padding:"2px 0 8px",letterSpacing:0.3},
  tinyBtn: {background:"none",border:"none",cursor:"pointer",color:"#D4AF69",padding:"2px 4px",fontSize:12,display:"flex",alignItems:"center",gap:2,fontFamily:"'Jost',sans-serif"},
  postBtn: {background:"transparent",border:"1px solid #222",color:"#D4AF69",borderRadius:6,padding:"8px 14px",cursor:"pointer",fontSize:11,fontFamily:"'Jost',sans-serif",letterSpacing:1,textTransform:"uppercase",flexShrink:0},

  detailBox: {background:"#0a0a0a",border:"1px solid #1a1a1a",borderRadius:12,width:"95%",maxWidth:900,height:"90vh",maxHeight:720,overflow:"hidden",position:"relative",display:"flex"},
  closeBtn: {position:"absolute",top:10,right:12,zIndex:10,background:"rgba(0,0,0,0.7)",border:"none",color:"#666",cursor:"pointer",fontSize:15,borderRadius:"50%",width:30,height:30,display:"flex",alignItems:"center",justifyContent:"center"},

  statCard: {background:"#111",border:"1px solid #1a1a1a",borderRadius:10,padding:"14px 10px",textAlign:"center",display:"flex",flexDirection:"column",alignItems:"center",gap:4},
  sectionLabel: {color:"#333",fontSize:10,letterSpacing:2,textTransform:"uppercase",marginBottom:8},

  footer: {textAlign:"center",padding:"50px 20px 70px",borderTop:"1px solid #0d0d0d"},
};
