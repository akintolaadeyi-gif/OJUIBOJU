import { useState, useEffect, useRef } from "react";

const MODES = [
  {
    id: "script", label: "Script Idea", icon: "🎬", color: "#f5a623",
    description: "3-act structure & key scenes",
    examples: ["A prince who must choose between love and tradition", "Two rival market women in Lagos", "A detective solving a mystery in ancient Oyo"],
    prompt: (p) => `You are a creative Yoruba/Nollywood film writer. Generate a compelling Yoruba film script idea based on this prompt: "${p}". Include: title, logline, three-act structure summary, and 3 key scenes. Keep it rooted in Yoruba culture and tradition.`,
  },
  {
    id: "synopsis", label: "Film Synopsis", icon: "📖", color: "#e879f9",
    description: "Genre, characters & story",
    examples: ["Iyawo Oba — a queen's forbidden love", "Abiku — a child born to die and return", "Sango's last thunder"],
    prompt: (p) => `You are a Nollywood film expert. Write a compelling film synopsis for a Yoruba movie based on this title or idea: "${p}". Include genre, setting, main characters, and a gripping 2-paragraph synopsis.`,
  },
  {
    id: "cast", label: "Cast & Crew", icon: "🎭", color: "#34d399",
    description: "Real Nollywood actors & picks",
    examples: ["An epic war film set in the Yoruba empire", "A modern romance between a lawyer and a farmer", "A horror film about the Oro masquerade"],
    prompt: (p) => `You are a Nollywood casting director. Suggest ideal cast and crew for this Yoruba film concept: "${p}". Include lead actors (real Nollywood actors), director suggestion, and brief reasoning for each choice.`,
  },
  {
    id: "poster", label: "Poster", icon: "🖼️", color: "#60a5fa",
    description: "Colors & Yoruba aesthetics",
    examples: ["A mystical film about Osun goddess", "A political thriller set in 1960s Ibadan", "A comedy about a man with 4 wives"],
    prompt: (p) => `You are a film poster art director. Write a vivid, detailed visual description for a Yoruba film poster based on this concept: "${p}". Describe composition, colors, typography style, mood, and key visual elements that reflect Yoruba aesthetics.`,
  },
];

function TypeWriter({ text, speed = 8 }) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);
  const idx = useRef(0);
  useEffect(() => {
    setDisplayed(""); setDone(false); idx.current = 0;
    if (!text) return;
    const interval = setInterval(() => {
      if (idx.current < text.length) { setDisplayed(text.slice(0, idx.current + 1)); idx.current++; }
      else { setDone(true); clearInterval(interval); }
    }, speed);
    return () => clearInterval(interval);
  }, [text, speed]);
  return { displayed, done };
}

export default function AICreator() {
  const [mode, setMode] = useState("script");
  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState([]);
  const resultRef = useRef(null);
  const activeMode = MODES.find((m) => m.id === mode);
  const { displayed, done } = TypeWriter({ text: result });

  useEffect(() => {
    if (displayed && resultRef.current) resultRef.current.scrollTop = resultRef.current.scrollHeight;
  }, [displayed]);

  async function handleGenerate() {
    if (!prompt.trim() || loading) return;
    setLoading(true); setResult(""); setError("");
    try {
      const response = await fetch((import.meta.env.VITE_API_URL || "https://ojuiboju-production.up.railway.app") + "/api/generate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: activeMode.prompt(prompt) }),
      });
      const data = await response.json();
      const text = data.result || "No response.";
      setResult(text);
      setHistory(prev => [{ mode: activeMode.label, icon: activeMode.icon, prompt: prompt.slice(0, 60), result: text, time: new Date().toLocaleTimeString() }, ...prev].slice(0, 5));
    } catch { setError("Something went wrong. Please try again."); }
    finally { setLoading(false); }
  }

  function handleCopy() { navigator.clipboard.writeText(result); setCopied(true); setTimeout(() => setCopied(false), 2000); }
  function handleExample(ex) { setPrompt(ex); setResult(""); }

  return (
    <div style={{minHeight:"100vh",background:"#08040f",padding:"0 0 80px"}}>
      <div style={{textAlign:"center",padding:"40px 20px 32px"}}>
        <h1 style={{fontFamily:"Bebas Neue, sans-serif",fontSize:"clamp(2.8rem,8vw,5.5rem)",color:"white",lineHeight:"0.95",letterSpacing:"0.02em",marginBottom:"12px"}}>
          AI FILM<br/><span style={{color:"#f5a623"}}>CREATOR</span>
        </h1>
        <p style={{color:"rgba(255,255,255,0.35)",fontSize:"13px",maxWidth:"360px",margin:"0 auto",lineHeight:"1.7"}}>
          Generate Yoruba film scripts, synopses, cast suggestions and poster concepts with AI
        </p>
      </div>

      <div style={{maxWidth:"900px",margin:"0 auto",padding:"0 16px"}}>
        {/* Mode Tabs — 2x2 on mobile, 4 col on desktop */}
        <div className="mode-grid" style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"8px",marginBottom:"24px"}}>
          {MODES.map((m) => (
            <button key={m.id} onClick={() => { setMode(m.id); setResult(""); setPrompt(""); }}
              style={{padding:"12px 8px",borderRadius:"14px",cursor:"pointer",transition:"all 0.2s",textAlign:"center",
                background:mode===m.id?`${m.color}15`:"rgba(255,255,255,0.03)",
                border:mode===m.id?`1.5px solid ${m.color}60`:"1.5px solid rgba(255,255,255,0.07)",
                transform:mode===m.id?"translateY(-2px)":"none",
                boxShadow:mode===m.id?`0 8px 24px ${m.color}20`:"none"}}>
              <div style={{fontSize:"22px",marginBottom:"6px"}}>{m.icon}</div>
              <div style={{color:mode===m.id?m.color:"rgba(255,255,255,0.5)",fontSize:"11px",fontWeight:"700",letterSpacing:"0.03em"}}>{m.label}</div>
              <div className="hide-mobile" style={{color:"rgba(255,255,255,0.25)",fontSize:"10px",marginTop:"3px",lineHeight:"1.4"}}>{m.description}</div>
            </button>
          ))}
        </div>

        {/* Main layout — stacks on mobile */}
        <div className="creator-layout" style={{display:"grid",gridTemplateColumns:"1fr 260px",gap:"14px",alignItems:"start"}}>
          <div>
            {/* Prompt */}
            <div style={{background:"rgba(255,255,255,0.03)",border:`1.5px solid ${activeMode.color}30`,borderRadius:"18px",padding:"18px",marginBottom:"14px"}}>
              <div style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"10px"}}>
                <span style={{fontSize:"16px"}}>{activeMode.icon}</span>
                <span style={{color:activeMode.color,fontSize:"11px",fontWeight:"700",letterSpacing:"0.2em",textTransform:"uppercase"}}>{activeMode.label}</span>
              </div>
              <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => { if (e.key==="Enter" && e.metaKey) handleGenerate(); }}
                placeholder={`Describe your ${activeMode.label.toLowerCase()} idea...`}
                rows={4}
                style={{width:"100%",background:"transparent",color:"white",fontSize:"14px",resize:"none",outline:"none",border:"none",lineHeight:"1.7"}}
              />
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginTop:"14px",paddingTop:"14px",borderTop:"1px solid rgba(255,255,255,0.06)"}}>
                <span style={{color:"rgba(255,255,255,0.2)",fontSize:"11px"}} className="hide-mobile">⌘ + Enter</span>
                <button onClick={handleGenerate} disabled={loading || !prompt.trim()}
                  style={{padding:"10px 22px",borderRadius:"12px",fontWeight:"800",fontSize:"13px",cursor:loading||!prompt.trim()?"not-allowed":"pointer",
                    background:loading||!prompt.trim()?"rgba(255,255,255,0.05)":activeMode.color,
                    color:loading||!prompt.trim()?"rgba(255,255,255,0.3)":"#08040f",
                    border:"none",transition:"all 0.2s",width:"100%",maxWidth:"200px",
                    boxShadow:loading||!prompt.trim()?"none":`0 0 20px ${activeMode.color}40`}}>
                  {loading ? (
                    <span style={{display:"flex",alignItems:"center",justifyContent:"center",gap:"8px"}}>
                      <span style={{width:"11px",height:"11px",borderRadius:"50%",border:"2px solid rgba(255,255,255,0.3)",borderTopColor:"white",display:"inline-block",animation:"spin 0.8s linear infinite"}}/>
                      Generating...
                    </span>
                  ) : `Generate`}
                </button>
              </div>
            </div>

            {error && <div style={{background:"rgba(239,68,68,0.1)",border:"1px solid rgba(239,68,68,0.2)",borderRadius:"12px",padding:"12px 16px",marginBottom:"14px"}}><p style={{color:"#f87171",fontSize:"13px"}}>⚠ {error}</p></div>}

            {(result || loading) && (
              <div style={{background:"rgba(255,255,255,0.03)",border:`1.5px solid ${activeMode.color}25`,borderRadius:"18px",overflow:"hidden"}}>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 18px",borderBottom:"1px solid rgba(255,255,255,0.06)",background:`${activeMode.color}08`}}>
                  <div style={{display:"flex",alignItems:"center",gap:"8px"}}>
                    <span style={{fontSize:"14px"}}>{activeMode.icon}</span>
                    <span style={{color:activeMode.color,fontSize:"11px",fontWeight:"700",letterSpacing:"0.2em",textTransform:"uppercase"}}>{loading?"Generating...":"Result"}</span>
                    {!done && result && <span style={{width:"6px",height:"6px",borderRadius:"50%",background:activeMode.color,display:"inline-block",animation:"pulse 1s infinite"}}/>}
                  </div>
                  {done && result && (
                    <button onClick={handleCopy} style={{fontSize:"12px",color:copied?"#34d399":"rgba(255,255,255,0.4)",background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.1)",padding:"4px 12px",borderRadius:"8px",cursor:"pointer"}}>
                      {copied?"✓ Copied!":"Copy"}
                    </button>
                  )}
                </div>
                <div ref={resultRef} style={{padding:"18px",maxHeight:"380px",overflowY:"auto"}}>
                  {loading && !result ? (
                    <div style={{display:"flex",gap:"6px",alignItems:"center"}}>
                      {[0,1,2].map(i=><div key={i} style={{width:"8px",height:"8px",borderRadius:"50%",background:activeMode.color,animation:`bounce 1.2s ease-in-out ${i*0.2}s infinite`}}/>)}
                    </div>
                  ) : (
                    <p style={{color:"rgba(255,255,255,0.8)",fontSize:"14px",lineHeight:"1.9",whiteSpace:"pre-wrap",margin:0}}>
                      {displayed}
                      {!done && <span style={{display:"inline-block",width:"2px",height:"14px",background:activeMode.color,marginLeft:"2px",verticalAlign:"middle",animation:"blink 0.7s infinite"}}/>}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right panel */}
          <div style={{display:"flex",flexDirection:"column",gap:"14px"}}>
            <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:"14px",padding:"14px"}}>
              <p style={{color:"rgba(255,255,255,0.3)",fontSize:"10px",fontWeight:"700",letterSpacing:"0.2em",textTransform:"uppercase",marginBottom:"10px"}}>Try These</p>
              <div style={{display:"flex",flexDirection:"column",gap:"7px"}}>
                {activeMode.examples.map((ex,i)=>(
                  <button key={i} onClick={()=>handleExample(ex)}
                    style={{textAlign:"left",padding:"9px 11px",borderRadius:"9px",background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.06)",color:"rgba(255,255,255,0.55)",fontSize:"12px",lineHeight:"1.5",cursor:"pointer",transition:"all 0.2s"}}
                    onMouseEnter={e=>{e.currentTarget.style.background=`${activeMode.color}10`;e.currentTarget.style.borderColor=`${activeMode.color}30`;e.currentTarget.style.color="rgba(255,255,255,0.8)";}}
                    onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,0.03)";e.currentTarget.style.borderColor="rgba(255,255,255,0.06)";e.currentTarget.style.color="rgba(255,255,255,0.55)";}}>
                    "{ex}"
                  </button>
                ))}
              </div>
            </div>
            {history.length > 0 && (
              <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:"14px",padding:"14px"}}>
                <p style={{color:"rgba(255,255,255,0.3)",fontSize:"10px",fontWeight:"700",letterSpacing:"0.2em",textTransform:"uppercase",marginBottom:"10px"}}>Recent</p>
                <div style={{display:"flex",flexDirection:"column",gap:"7px"}}>
                  {history.map((h,i)=>(
                    <button key={i} onClick={()=>{setResult(h.result);setPrompt(h.prompt);}}
                      style={{textAlign:"left",padding:"9px 11px",borderRadius:"9px",background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.06)",cursor:"pointer",transition:"all 0.2s"}}
                      onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.15)";}}
                      onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.06)";}}>
                      <div style={{display:"flex",alignItems:"center",gap:"6px",marginBottom:"3px"}}>
                        <span style={{fontSize:"11px"}}>{h.icon}</span>
                        <span style={{color:"rgba(255,255,255,0.4)",fontSize:"10px"}}>{h.mode} · {h.time}</span>
                      </div>
                      <p style={{color:"rgba(255,255,255,0.6)",fontSize:"11px",margin:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{h.prompt}...</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.3; } }
        @keyframes bounce { 0%,80%,100% { transform:translateY(0); } 40% { transform:translateY(-8px); } }
        @keyframes blink { 0%,100% { opacity:1; } 50% { opacity:0; } }
        textarea::placeholder { color: rgba(255,255,255,0.2); }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 4px; }
        @media (max-width: 640px) {
          .mode-grid { grid-template-columns: repeat(2,1fr) !important; }
          .creator-layout { grid-template-columns: 1fr !important; }
          .hide-mobile { display: none !important; }
        }
      `}</style>
    </div>
  );
}
