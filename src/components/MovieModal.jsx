import { useState, useEffect, useRef } from "react";

function saveProgress(youtubeId, seconds) {
  if (!youtubeId || !seconds || seconds < 5) return;
  const all = JSON.parse(localStorage.getItem("continueWatching") || "{}");
  all[youtubeId] = { seconds, savedAt: Date.now() };
  localStorage.setItem("continueWatching", JSON.stringify(all));
}
function getSavedProgress(youtubeId) {
  if (!youtubeId) return 0;
  const all = JSON.parse(localStorage.getItem("continueWatching") || "{}");
  return all[youtubeId]?.seconds || 0;
}
function clearProgress(youtubeId) {
  const all = JSON.parse(localStorage.getItem("continueWatching") || "{}");
  delete all[youtubeId];
  localStorage.setItem("continueWatching", JSON.stringify(all));
}
function saveMovieMeta(movie) {
  if (!movie?.youtubeId) return;
  const all = JSON.parse(localStorage.getItem("movieMeta") || "{}");
  all[movie.youtubeId] = { title: movie.title, thumbnail: movie.thumbnail, year: movie.year, genre: movie.genre, description: movie.description, tags: movie.tags, rating: movie.rating, youtubeId: movie.youtubeId };
  localStorage.setItem("movieMeta", JSON.stringify(all));
}

export default function MovieModal({ movie, onClose }) {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeVideo, setActiveVideo] = useState(null);
  const [inWatchlist, setInWatchlist] = useState(false);
  const [resumeSeconds, setResumeSeconds] = useState(0);
  const [showResumePrompt, setShowResumePrompt] = useState(false);
  const [watchedSeconds, setWatchedSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [iframeKey, setIframeKey] = useState(0);
  const timerRef = useRef(null);
  const controlsTimerRef = useRef(null);
  const watchedRef = useRef(0);
  const currentVideoIdRef = useRef(null);
  const startTimeRef = useRef(null);

  useEffect(() => { saveMovieMeta(movie); }, [movie]);
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("watchlist") || "[]");
    setInWatchlist(saved.some(m => m.youtubeId === movie.youtubeId));
  }, [movie.youtubeId]);
  useEffect(() => {
    const handleKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);
  useEffect(() => {
    setLoading(true);
    fetch("https://ojuiboju-production.up.railway.app" + "/api/youtube-search?q=" + encodeURIComponent(movie.title))
      .then(r => r.json())
      .then(data => {
        setVideos(data.videos || []);
        const first = data.videos?.[0] || null;
        if (first) {
          const saved = getSavedProgress(first.id);
          if (saved > 10) { setResumeSeconds(saved); setShowResumePrompt(true); watchedRef.current = saved; }
          setActiveVideo(first);
          currentVideoIdRef.current = first.id;
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [movie.title]);
  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (!activeVideo || showResumePrompt || isPaused) return;
    startTimeRef.current = Date.now();
    timerRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
      const total = watchedRef.current + elapsed;
      setWatchedSeconds(total);
      saveProgress(currentVideoIdRef.current, total);
    }, 5000);
    return () => clearInterval(timerRef.current);
  }, [activeVideo, showResumePrompt, isPaused]);
  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      if (currentVideoIdRef.current && startTimeRef.current) {
        const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
        const total = watchedRef.current + elapsed;
        if (total > 10) saveProgress(currentVideoIdRef.current, total);
      }
    };
  }, []);

  function showControlsTemporarily() {
    setShowControls(true);
    clearTimeout(controlsTimerRef.current);
    controlsTimerRef.current = setTimeout(() => setShowControls(false), 3000);
  }
  function handleSkip(secs) {
    const newTime = Math.max(0, watchedSeconds + secs);
    watchedRef.current = newTime;
    setWatchedSeconds(newTime);
    setIframeKey(k => k + 1);
    startTimeRef.current = Date.now();
    showControlsTemporarily();
  }
  function handlePlayPause() {
    if (isPaused) {
      setIsPaused(false);
      startTimeRef.current = Date.now();
    } else {
      if (startTimeRef.current) {
        const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
        watchedRef.current = watchedRef.current + elapsed;
      }
      setIsPaused(true);
      setIframeKey(k => k + 1);
    }
    showControlsTemporarily();
  }
  function handleVideoSelect(v) {
    if (currentVideoIdRef.current && startTimeRef.current) {
      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
      const total = watchedRef.current + elapsed;
      if (total > 10) saveProgress(currentVideoIdRef.current, total);
    }
    clearInterval(timerRef.current);
    const saved = getSavedProgress(v.id);
    watchedRef.current = saved > 10 ? saved : 0;
    currentVideoIdRef.current = v.id;
    startTimeRef.current = Date.now();
    setWatchedSeconds(watchedRef.current);
    setIsPaused(false);
    if (saved > 10) { setResumeSeconds(saved); setShowResumePrompt(true); }
    else { setResumeSeconds(0); setShowResumePrompt(false); }
    setActiveVideo(v);
    setIsPaused(false);
    setIframeKey(k => k + 1);
  }
  function buildEmbedUrl(videoId, startSeconds = 0) {
    if (isPaused) return "https://www.youtube.com/embed/" + videoId + "?autoplay=0&playsinline=1&rel=0&start=" + Math.floor(startSeconds);
    const base = "https://www.youtube.com/embed/" + videoId + "?autoplay=1&enablejsapi=1&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&origin=" + window.location.origin;
    return startSeconds > 0 ? base + "&start=" + Math.floor(startSeconds) : base;
  }
  function handleResume() { watchedRef.current = resumeSeconds; startTimeRef.current = Date.now(); setWatchedSeconds(resumeSeconds); setShowResumePrompt(false); setIframeKey(k => k + 1); }
  function handleStartOver() { if (activeVideo) clearProgress(activeVideo.id); watchedRef.current = 0; startTimeRef.current = Date.now(); setResumeSeconds(0); setWatchedSeconds(0); setShowResumePrompt(false); setIframeKey(k => k + 1); }
  function toggleWatchlist() {
    const saved = JSON.parse(localStorage.getItem("watchlist") || "[]");
    if (inWatchlist) { localStorage.setItem("watchlist", JSON.stringify(saved.filter(m => m.youtubeId !== movie.youtubeId))); setInWatchlist(false); }
    else { saved.push(movie); localStorage.setItem("watchlist", JSON.stringify(saved)); setInWatchlist(true); }
  }
  function formatTime(seconds) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (h > 0) return h + ":" + String(m).padStart(2,"0") + ":" + String(s).padStart(2,"0");
    return m + ":" + String(s).padStart(2,"0");
  }

  const btn = { width:"56px",height:"56px",borderRadius:"50%",background:"rgba(0,0,0,0.55)",backdropFilter:"blur(10px)",border:"1px solid rgba(255,255,255,0.25)",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",color:"white",fontSize:"20px",position:"relative" };
  const bigBtn = { ...btn,width:"72px",height:"72px",fontSize:"28px",background:"rgba(0,0,0,0.65)",border:"2px solid rgba(255,255,255,0.35)" };

  return (
    <div style={{position:"fixed",inset:0,zIndex:50,background:"rgba(0,0,0,0.95)",display:"flex",alignItems:"flex-start",justifyContent:"center",overflowY:"auto",WebkitOverflowScrolling:"touch"}} onClick={onClose}>
      <div style={{background:"#0a0a0a",width:"100%",maxWidth:"760px",margin:"0 auto"}} className="modal-container" onClick={e => e.stopPropagation()}>

        <div style={{position:"relative",width:"100%",paddingTop:"56.25%",background:"black"}} onClick={handlePlayerTap => showControlsTemporarily()}>
          {loading ? (
            <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center"}}><p style={{color:"rgba(255,255,255,0.4)",fontSize:"14px"}}>Finding videos...</p></div>
          ) : activeVideo ? (
            <>
              <iframe key={iframeKey + activeVideo.id} src={buildEmbedUrl(activeVideo.id, showResumePrompt ? 0 : watchedRef.current)}
                title={activeVideo.title} style={{position:"absolute",top:0,left:0,width:"100%",height:"100%",border:"none"}}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen />

              <button onClick={(e)=>{e.stopPropagation();onClose();}} style={{position:"absolute",top:"10px",right:"10px",background:"rgba(0,0,0,0.7)",color:"white",border:"none",borderRadius:"50%",width:"40px",height:"40px",fontSize:"18px",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",zIndex:30,backdropFilter:"blur(4px)"}}>✕</button>
<button onClick={(e)=>{e.stopPropagation();onClose();}} style={{position:"absolute",top:"10px",right:"10px",background:"rgba(0,0,0,0.75)",color:"white",border:"none",borderRadius:"50%",width:"44px",height:"44px",fontSize:"20px",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",zIndex:50,backdropFilter:"blur(4px)"}}>✕</button>
{!showResumePrompt && (
                <div style={{position:"absolute",inset:0,opacity:showControls?1:0,transition:"opacity 0.3s",pointerEvents:showControls?"auto":"none"}} onClick={showControlsTemporarily}>
                  <div style={{position:"absolute",top:0,left:0,right:0,padding:"12px 16px",background:"linear-gradient(to bottom,rgba(0,0,0,0.75),transparent)",display:"flex",justifyContent:"flex-end",alignItems:"center"}}>
                    <button onClick={e=>{e.stopPropagation();toggleWatchlist();}} style={{...btn,width:"40px",height:"40px",fontSize:"18px",color:inWatchlist?"#f5a623":"white"}}>{inWatchlist?"★":"☆"}</button>
                  </div>
                  <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",gap:"28px"}}>
                    <button onClick={e=>{e.stopPropagation();handleSkip(-10);}} style={btn}>
                      <span style={{fontSize:"24px"}}>↺</span>
                      <span style={{position:"absolute",bottom:"12px",fontSize:"9px",fontWeight:"800"}}>10</span>
                    </button>
                    <button onClick={e=>{e.stopPropagation();handlePlayPause();}} style={bigBtn}>{isPaused?"▶":"⏸"}</button>
                    <button onClick={e=>{e.stopPropagation();handleSkip(10);}} style={btn}>
                      <span style={{fontSize:"24px"}}>↻</span>
                      <span style={{position:"absolute",bottom:"12px",fontSize:"9px",fontWeight:"800"}}>10</span>
                    </button>
                  </div>
                  <div style={{position:"absolute",bottom:0,left:0,right:0,padding:"10px 16px 14px",background:"linear-gradient(to top,rgba(0,0,0,0.85),transparent)"}}>
                    <div style={{display:"flex",alignItems:"center",gap:"10px"}}>
                      <span style={{color:"white",fontSize:"12px",fontWeight:"700",whiteSpace:"nowrap",minWidth:"40px"}}>{formatTime(watchedSeconds)}</span>
                      <div style={{flex:1,height:"3px",background:"rgba(255,255,255,0.25)",borderRadius:"2px",position:"relative"}}>
                        <div style={{height:"100%",width:"40%",background:"#f5a623",borderRadius:"2px"}} />
                        <div style={{position:"absolute",top:"-5px",left:"40%",transform:"translateX(-50%)",width:"13px",height:"13px",borderRadius:"50%",background:"#f5a623",boxShadow:"0 0 6px rgba(245,166,35,0.8)"}} />
                      </div>
                      <span style={{color:"rgba(255,255,255,0.45)",fontSize:"11px",whiteSpace:"nowrap"}}>LIVE</span>
                    </div>
                  </div>
                </div>
              )}

              {activeVideo && (
                <a href={`https://www.youtube.com/watch?v=${activeVideo.id}`} target="_blank" rel="noreferrer"
                  style={{position:"absolute",bottom:"60px",left:"50%",transform:"translateX(-50%)",zIndex:25,background:"#ff0000",color:"white",padding:"10px 20px",borderRadius:"10px",fontWeight:"700",fontSize:"13px",textDecoration:"none",display:"flex",alignItems:"center",gap:"8px",opacity:0.9}}>
                  ▶ Watch on YouTube
                </a>
              )}
              {showResumePrompt && (
                <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.85)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:"16px",zIndex:20,padding:"20px"}}>
                  <p style={{color:"white",fontWeight:"700",fontSize:"18px",marginBottom:"4px",textAlign:"center"}}>Continue Watching?</p>
                  <p style={{color:"rgba(255,255,255,0.5)",fontSize:"14px",marginBottom:"8px"}}>You stopped at <span style={{color:"#f5a623",fontWeight:"600"}}>{formatTime(resumeSeconds)}</span></p>
                  <div style={{display:"flex",gap:"12px"}}>
                    <button onClick={handleResume} style={{padding:"13px 26px",borderRadius:"14px",background:"#f5a623",color:"#08040f",fontWeight:"800",fontSize:"15px",border:"none",cursor:"pointer"}}>▶ Resume</button>
                    <button onClick={handleStartOver} style={{padding:"13px 26px",borderRadius:"14px",background:"rgba(255,255,255,0.1)",border:"1px solid rgba(255,255,255,0.2)",color:"white",fontWeight:"600",fontSize:"15px",cursor:"pointer"}}>Start Over</button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center"}}><p style={{color:"rgba(255,255,255,0.4)",fontSize:"14px"}}>No videos found</p></div>
          )}
        </div>

        <div style={{padding:"12px 16px 0"}}>
            <a href={activeVideo ? `https://www.youtube.com/watch?v=${activeVideo.id}` : "#"} target="_blank" rel="noreferrer"
              style={{display:"flex",alignItems:"center",justifyContent:"center",gap:"10px",width:"100%",padding:"13px",borderRadius:"14px",background:"#ff0000",color:"white",fontWeight:"800",fontSize:"15px",textDecoration:"none",marginBottom:"4px"}}>
              <span style={{fontSize:"20px"}}>▶</span> Watch on YouTube
            </a>
          </div>
          <div style={{padding:"16px"}}>
          <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:"12px",marginBottom:"10px"}}>
            <div style={{flex:1,minWidth:0}}>
              <h2 style={{color:"white",fontWeight:"700",fontSize:"16px",lineHeight:"1.3",marginBottom:"4px"}}>{movie.title}</h2>
              <p style={{color:"rgba(255,255,255,0.4)",fontSize:"12px"}}>{movie.year} · {movie.genre}</p>
            </div>
            <button onClick={toggleWatchlist} style={{flexShrink:0,padding:"10px 16px",borderRadius:"12px",fontSize:"13px",fontWeight:"700",cursor:"pointer",whiteSpace:"nowrap",background:inWatchlist?"#f5a623":"rgba(255,255,255,0.05)",color:inWatchlist?"#08040f":"rgba(255,255,255,0.6)",border:inWatchlist?"none":"1px solid rgba(255,255,255,0.1)"}}>
              {inWatchlist?"✓ Saved":"+ Watchlist"}
            </button>
          </div>
          <p style={{color:"rgba(255,255,255,0.55)",fontSize:"13px",lineHeight:"1.7",marginBottom:"12px"}}>{movie.description}</p>
          <div style={{display:"flex",flexWrap:"wrap",gap:"6px",marginBottom:"16px"}}>
            {movie.tags.map(tag => (<span key={tag} style={{fontSize:"11px",padding:"3px 10px",borderRadius:"20px",background:"rgba(245,166,35,0.1)",color:"rgba(245,166,35,0.8)",border:"1px solid rgba(245,166,35,0.2)"}}>{tag}</span>))}
          </div>
          {videos.length > 0 && (
            <div>
              <p style={{color:"rgba(255,255,255,0.3)",fontSize:"10px",fontWeight:"700",letterSpacing:"0.15em",textTransform:"uppercase",marginBottom:"10px"}}>Related Videos</p>
              <div style={{display:"flex",gap:"10px",overflowX:"auto",paddingBottom:"8px",WebkitOverflowScrolling:"touch"}} className="hide-scrollbar">
                {videos.map(v => {
                  const savedSecs = getSavedProgress(v.id);
                  return (
                    <div key={v.id} onClick={() => handleVideoSelect(v)} style={{flexShrink:0,width:"140px",cursor:"pointer",borderRadius:"10px",overflow:"hidden",border:"1px solid "+(activeVideo&&activeVideo.id===v.id?"#f5a623":"rgba(255,255,255,0.1)"),position:"relative"}}>
                      <img src={v.thumbnail} alt={v.title} style={{width:"100%",aspectRatio:"16/9",objectFit:"cover",display:"block"}} />
                      {savedSecs > 10 && (<div style={{position:"absolute",top:"5px",left:"5px",background:"#f5a623",color:"#08040f",fontSize:"9px",fontWeight:"700",padding:"2px 6px",borderRadius:"6px"}}>{formatTime(savedSecs)}</div>)}
                      <p style={{color:"rgba(255,255,255,0.6)",fontSize:"11px",padding:"6px 8px",lineHeight:"1.4",display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",overflow:"hidden"}}>{v.title}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
      <style>{"@media(min-width:640px){.modal-container{border-radius:20px!important;margin:24px auto!important;width:calc(100% - 48px)!important}}.hide-scrollbar::-webkit-scrollbar{display:none}.hide-scrollbar{-ms-overflow-style:none;scrollbar-width:none}"}</style>
    </div>
  );
}