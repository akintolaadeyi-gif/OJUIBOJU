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
  all[movie.youtubeId] = {
    title: movie.title, thumbnail: movie.thumbnail,
    year: movie.year, genre: movie.genre,
    description: movie.description, tags: movie.tags,
    rating: movie.rating, youtubeId: movie.youtubeId,
  };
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
  const timerRef = useRef(null);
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
    // Lock body scroll on mobile
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  useEffect(() => {
    setLoading(true);
    fetch("https://ojuiboju-production.up.railway.app/api/youtube-search?q=" + encodeURIComponent(movie.title))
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
    if (!activeVideo || showResumePrompt) return;
    startTimeRef.current = Date.now();
    timerRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
      const total = watchedRef.current + elapsed;
      setWatchedSeconds(total);
      saveProgress(currentVideoIdRef.current, total);
    }, 5000);
    return () => clearInterval(timerRef.current);
  }, [activeVideo, showResumePrompt]);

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
    if (saved > 10) { setResumeSeconds(saved); setShowResumePrompt(true); }
    else { setResumeSeconds(0); setShowResumePrompt(false); }
    setActiveVideo(v);
  }

  function buildEmbedUrl(videoId, startSeconds = 0) {
    const base = `https://www.youtube.com/embed/${videoId}?autoplay=1&enablejsapi=1&playsinline=1&rel=0&modestbranding=1&origin=${window.location.origin}`;
    return startSeconds > 0 ? base + `&start=${Math.floor(startSeconds)}` : base;
  }

  function handleResume() { watchedRef.current = resumeSeconds; startTimeRef.current = Date.now(); setShowResumePrompt(false); }
  function handleStartOver() { if (activeVideo) clearProgress(activeVideo.id); watchedRef.current = 0; startTimeRef.current = Date.now(); setResumeSeconds(0); setShowResumePrompt(false); }

  function toggleWatchlist() {
    const saved = JSON.parse(localStorage.getItem("watchlist") || "[]");
    if (inWatchlist) {
      localStorage.setItem("watchlist", JSON.stringify(saved.filter(m => m.youtubeId !== movie.youtubeId)));
      setInWatchlist(false);
    } else {
      saved.push(movie);
      localStorage.setItem("watchlist", JSON.stringify(saved));
      setInWatchlist(true);
    }
  }

  function formatTime(seconds) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m ${s}s`;
  }

  return (
    <div
      style={{position:"fixed",inset:0,zIndex:50,background:"rgba(0,0,0,0.9)",backdropFilter:"blur(8px)",display:"flex",alignItems:"flex-start",justifyContent:"center",overflowY:"auto",WebkitOverflowScrolling:"touch"}}
      onClick={onClose}
    >
      <div
        style={{background:"#0f0f0f",border:"1px solid rgba(255,255,255,0.1)",borderRadius:"0",width:"100%",maxWidth:"760px",margin:"0 auto"}}
        className="modal-container"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Video Player */}
        <div style={{position:"relative",width:"100%",paddingTop:"56.25%",background:"black"}}>
          {loading ? (
            <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
              <p style={{color:"rgba(255,255,255,0.4)",fontSize:"14px"}}>Finding videos...</p>
            </div>
          ) : activeVideo ? (
            <>
              <iframe
                key={activeVideo.id + (showResumePrompt ? "prompt" : resumeSeconds)}
                src={buildEmbedUrl(activeVideo.id, showResumePrompt ? 0 : resumeSeconds)}
                title={activeVideo.title}
                style={{position:"absolute",top:0,left:0,width:"100%",height:"100%",border:"none"}}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
              />
              {!showResumePrompt && watchedSeconds > 0 && (
                <div style={{position:"absolute",bottom:"12px",left:"12px",background:"rgba(0,0,0,0.7)",color:"rgba(255,255,255,0.6)",fontSize:"11px",padding:"4px 10px",borderRadius:"8px",backdropFilter:"blur(4px)",pointerEvents:"none"}}>
                  ⏱ {formatTime(watchedSeconds)}
                </div>
              )}
              {showResumePrompt && (
                <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.82)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:"16px",zIndex:20,padding:"20px"}}>
                  <div style={{textAlign:"center"}}>
                    <p style={{color:"white",fontWeight:"700",fontSize:"18px",marginBottom:"6px"}}>Continue Watching?</p>
                    <p style={{color:"rgba(255,255,255,0.5)",fontSize:"14px"}}>You stopped at <span style={{color:"#f5a623",fontWeight:"600"}}>{formatTime(resumeSeconds)}</span></p>
                  </div>
                  <div style={{display:"flex",gap:"12px"}}>
                    <button onClick={handleResume}
                      style={{padding:"14px 28px",borderRadius:"14px",background:"#f5a623",color:"#08040f",fontWeight:"800",fontSize:"15px",border:"none",cursor:"pointer",minWidth:"120px"}}>
                      ▶ Resume
                    </button>
                    <button onClick={handleStartOver}
                      style={{padding:"14px 28px",borderRadius:"14px",background:"rgba(255,255,255,0.1)",border:"1px solid rgba(255,255,255,0.2)",color:"rgba(255,255,255,0.8)",fontWeight:"600",fontSize:"15px",cursor:"pointer",minWidth:"120px"}}>
                      Start Over
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
              <p style={{color:"rgba(255,255,255,0.4)",fontSize:"14px"}}>No videos found</p>
            </div>
          )}
          {/* Close button — large tap target */}
          <button onClick={onClose}
            style={{position:"absolute",top:"10px",right:"10px",background:"rgba(0,0,0,0.7)",color:"white",border:"none",borderRadius:"50%",width:"40px",height:"40px",fontSize:"18px",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",zIndex:30,backdropFilter:"blur(4px)"}}>
            ✕
          </button>
        </div>

        {/* Movie Info */}
        <div style={{padding:"16px"}}>
          <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:"12px",marginBottom:"10px"}}>
            <div style={{flex:1,minWidth:0}}>
              <h2 style={{color:"white",fontWeight:"700",fontSize:"16px",lineHeight:"1.3",marginBottom:"4px"}}>{movie.title}</h2>
              <p style={{color:"rgba(255,255,255,0.4)",fontSize:"12px"}}>{movie.year} · {movie.genre}</p>
            </div>
            <button onClick={toggleWatchlist}
              style={{flexShrink:0,padding:"10px 16px",borderRadius:"12px",fontSize:"13px",fontWeight:"700",cursor:"pointer",whiteSpace:"nowrap",
                background:inWatchlist?"#f5a623":"rgba(255,255,255,0.05)",
                color:inWatchlist?"#08040f":"rgba(255,255,255,0.6)",
                border:inWatchlist?"none":"1px solid rgba(255,255,255,0.1)"}}>
              {inWatchlist ? "✓ Saved" : "+ Watchlist"}
            </button>
          </div>

          <p style={{color:"rgba(255,255,255,0.55)",fontSize:"13px",lineHeight:"1.7",marginBottom:"12px"}}>{movie.description}</p>

          <div style={{display:"flex",flexWrap:"wrap",gap:"6px",marginBottom:"16px"}}>
            {movie.tags.map((tag) => (
              <span key={tag} style={{fontSize:"11px",padding:"3px 10px",borderRadius:"20px",background:"rgba(245,166,35,0.1)",color:"rgba(245,166,35,0.8)",border:"1px solid rgba(245,166,35,0.2)"}}>{tag}</span>
            ))}
          </div>

          {/* Related Videos — horizontal scroll on mobile */}
          {videos.length > 0 && (
            <div>
              <p style={{color:"rgba(255,255,255,0.3)",fontSize:"10px",fontWeight:"700",letterSpacing:"0.15em",textTransform:"uppercase",marginBottom:"10px"}}>Related Videos</p>
              <div style={{display:"flex",gap:"10px",overflowX:"auto",paddingBottom:"8px",WebkitOverflowScrolling:"touch"}}
                className="hide-scrollbar">
                {videos.map((v) => {
                  const savedSecs = getSavedProgress(v.id);
                  const hasProgress = savedSecs > 10;
                  return (
                    <div key={v.id} onClick={() => handleVideoSelect(v)}
                      style={{flexShrink:0,width:"140px",cursor:"pointer",borderRadius:"10px",overflow:"hidden",border:`1px solid ${activeVideo && activeVideo.id === v.id ? "#f5a623" : "rgba(255,255,255,0.1)"}`,position:"relative",transition:"border-color 0.2s"}}>
                      <img src={v.thumbnail} alt={v.title} style={{width:"100%",aspectRatio:"16/9",objectFit:"cover",display:"block"}} />
                      {hasProgress && (
                        <div style={{position:"absolute",top:"5px",left:"5px",background:"#f5a623",color:"#08040f",fontSize:"9px",fontWeight:"700",padding:"2px 6px",borderRadius:"6px"}}>
                          {formatTime(savedSecs)}
                        </div>
                      )}
                      <p style={{color:"rgba(255,255,255,0.6)",fontSize:"11px",padding:"6px 8px",lineHeight:"1.4",display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",overflow:"hidden"}}>{v.title}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (min-width: 640px) {
          .modal-container {
            border-radius: 20px !important;
            margin: 24px auto !important;
            width: calc(100% - 48px) !important;
          }
        }
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
