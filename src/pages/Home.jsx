import { useState, useEffect } from "react";
import MovieCard from "../components/MovieCard";
import MovieModal from "../components/MovieModal";

function getContinueWatching() {
  const all = JSON.parse(localStorage.getItem("continueWatching") || "{}");
  const watchlist = JSON.parse(localStorage.getItem("watchlist") || "[]");
  const entries = Object.entries(all)
    .filter(([id, data]) => data.seconds > 10)
    .sort((a, b) => b[1].savedAt - a[1].savedAt)
    .slice(0, 10);
  return entries.map(([ytId, data]) => {
    const wl = watchlist.find(m => m.youtubeId === ytId);
    return {
      id: "yt-" + ytId, youtubeId: ytId,
      title: wl?.title || JSON.parse(localStorage.getItem("movieMeta") || "{}")[ytId]?.title || "Unknown Movie",
      thumbnail: `https://img.youtube.com/vi/${ytId}/mqdefault.jpg`,
      year: wl?.year || null, genre: wl?.genre || "Yoruba",
      director: wl?.director || "", cast: wl?.cast || [],
      description: wl?.description || "", rating: wl?.rating || "",
      tags: wl?.tags || ["yoruba"],
      savedSeconds: data.seconds, savedAt: data.savedAt,
    };
  });
}

function formatTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [trending, setTrending] = useState([]);
  const [trendingLoading, setTrendingLoading] = useState(true);
  const [liveResults, setLiveResults] = useState([]);
  const [liveLoading, setLiveLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [continueWatching, setContinueWatching] = useState([]);

  useEffect(() => {
    setContinueWatching(getContinueWatching());
  }, [selectedMovie]);

  useEffect(() => {
    fetch("https://ojuiboju-production.up.railway.app/api/youtube-search?q=latest+Yoruba+movie+2026")
      .then(r => r.json())
      .then(data => {
        setTrending((data.videos || []).map(v => ({
          id: "yt-" + v.id, title: v.title, year: v.year || null, genre: "Yoruba",
          director: "", cast: [], description: v.title,
          thumbnail: v.thumbnail, rating: "", tags: ["trending"], youtubeId: v.id,
        })));
        setTrendingLoading(false);
      })
      .catch(() => setTrendingLoading(false));
  }, []);

  function searchYoutube(q) {
    setLiveLoading(true); setSearched(true);
    fetch("https://ojuiboju-production.up.railway.app/api/youtube-search?q=" + encodeURIComponent(q))
      .then(r => r.json())
      .then(data => {
        setLiveResults((data.videos || []).map(v => ({
          id: "yt-" + v.id, title: v.title, year: v.year || null, genre: "Yoruba",
          director: "", cast: [], description: v.title,
          thumbnail: v.thumbnail, rating: "", tags: ["yoruba"], youtubeId: v.id,
        })));
        setLiveLoading(false);
      })
      .catch(() => setLiveLoading(false));
  }

  const newReleases = liveResults.filter(m => m.year && m.year >= 2020);
  const classics = liveResults.filter(m => !m.year || m.year < 2020);

  return (
    <main style={{minHeight:"100vh",padding:"0 16px 64px",maxWidth:"1400px",margin:"0 auto"}}>
      {selectedMovie && (
        <MovieModal movie={selectedMovie} onClose={() => {
          setSelectedMovie(null);
          setContinueWatching(getContinueWatching());
        }} />
      )}

      <section style={{textAlign:"center",padding:"48px 0 32px",maxWidth:"800px",margin:"0 auto"}}>
        <p style={{color:"#f5a623",fontSize:"11px",fontWeight:"600",letterSpacing:"0.3em",marginBottom:"16px",textTransform:"uppercase"}}>Yoruba Film Discovery</p>
        <h1 style={{fontSize:"clamp(2.5rem,6vw,5rem)",fontFamily:"Bebas Neue,sans-serif",fontWeight:"900",color:"white",marginBottom:"16px",lineHeight:"1.05",letterSpacing:"0.02em"}}>Watch the Best<br/><span style={{color:"#f5a623"}}>Yoruba Films</span></h1>
        <p style={{color:"rgba(255,255,255,0.4)",fontSize:"1rem",marginBottom:"40px",lineHeight:"1.7"}}>Stream thousands of Yoruba movies from timeless classics to the hottest 2026 releases.</p>
        <div style={{display:"flex",gap:"8px",maxWidth:"560px",margin:"0 auto 16px"}}>
          <input value={query} onChange={e => setQuery(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && query.trim()) searchYoutube(query); }}
            placeholder="Search movies, actors, year (e.g. 2015)..."
            style={{flex:1,background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.1)",borderRadius:"14px",padding:"14px 20px",color:"white",fontSize:"14px",outline:"none"}} />
          <button onClick={() => { if (query.trim()) searchYoutube(query); }}
            style={{padding:"14px 24px",borderRadius:"14px",background:"#f5a623",color:"#08040f",fontWeight:"800",fontSize:"14px",cursor:"pointer",whiteSpace:"nowrap",boxShadow:"0 0 20px rgba(245,166,35,0.3)"}}>Search</button>
        </div>
        <div style={{display:"flex",flexWrap:"wrap",gap:"8px",justifyContent:"center"}}>
          {["Odunlade Adekola","Femi Adebayo","Mercy Johnson","2026 Movies","2015 Movies","2010 Movies","Classic Yoruba"].map(tag => (
            <button key={tag} onClick={() => { setQuery(tag); searchYoutube(tag); }}
              style={{fontSize:"12px",padding:"6px 14px",borderRadius:"20px",background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.1)",color:"rgba(255,255,255,0.5)",cursor:"pointer"}}>{tag}</button>
          ))}
        </div>
      </section>

      {!searched && continueWatching.length > 0 && (
        <section style={{marginBottom:"48px"}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"20px"}}>
            <div>
              <h2 style={{fontFamily:"Bebas Neue,sans-serif",fontSize:"28px",color:"white",letterSpacing:"0.05em"}}>Continue Watching</h2>
              <p style={{color:"rgba(255,255,255,0.3)",fontSize:"12px",marginTop:"4px"}}>Pick up where you left off</p>
            </div>
            <button onClick={() => { localStorage.removeItem("continueWatching"); setContinueWatching([]); }}
              style={{fontSize:"12px",color:"rgba(255,255,255,0.3)",border:"1px solid rgba(255,255,255,0.1)",padding:"4px 14px",borderRadius:"20px",background:"none",cursor:"pointer"}}>Clear all</button>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(155px,1fr))",gap:"14px"}}>
            {continueWatching.map(movie => (
              <div key={movie.id} style={{position:"relative"}} onClick={() => setSelectedMovie(movie)}>
                <MovieCard movie={movie} onClick={() => {}} />
                <div style={{position:"absolute",bottom:"44px",left:"0",right:"0",height:"3px",background:"rgba(255,255,255,0.1)"}}>
                  <div style={{height:"100%",width:"40%",background:"#f5a623",borderRadius:"2px"}} />
                </div>
                <div style={{position:"absolute",top:"8px",right:"8px",background:"rgba(245,166,35,0.9)",color:"#08040f",fontSize:"10px",fontWeight:"700",padding:"3px 7px",borderRadius:"8px",pointerEvents:"none",zIndex:2}}>
                  ▶ {formatTime(movie.savedSeconds)}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {searched && (
        <section style={{marginBottom:"48px"}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"24px"}}>
            <h2 style={{fontFamily:"Bebas Neue,sans-serif",fontSize:"28px",color:"white",letterSpacing:"0.05em"}}>Search Results</h2>
            <button onClick={() => { setSearched(false); setLiveResults([]); setQuery(""); }}
              style={{fontSize:"12px",color:"#f5a623",border:"1px solid rgba(245,166,35,0.3)",padding:"4px 14px",borderRadius:"20px",background:"none",cursor:"pointer"}}>Clear</button>
          </div>
          {liveLoading ? (
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(155px,1fr))",gap:"14px"}}>
              {[...Array(10)].map((_,i) => <div key={i} style={{aspectRatio:"2/3",borderRadius:"12px"}} className="skeleton" />)}
            </div>
          ) : (
            <div>
              {newReleases.length > 0 && (
                <div style={{marginBottom:"32px"}}>
                  <p style={{color:"#f5a623",fontSize:"11px",fontWeight:"600",letterSpacing:"0.15em",marginBottom:"16px",textTransform:"uppercase"}}>New Releases ({newReleases.length})</p>
                  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(155px,1fr))",gap:"14px"}}>
                    {newReleases.map(movie => <MovieCard key={movie.id} movie={movie} onClick={() => setSelectedMovie(movie)} />)}
                  </div>
                </div>
              )}
              {classics.length > 0 && (
                <div>
                  <p style={{color:"rgba(255,255,255,0.35)",fontSize:"11px",fontWeight:"600",letterSpacing:"0.15em",marginBottom:"16px",textTransform:"uppercase"}}>Classic Films ({classics.length})</p>
                  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(155px,1fr))",gap:"14px"}}>
                    {classics.map(movie => <MovieCard key={movie.id} movie={movie} onClick={() => setSelectedMovie(movie)} />)}
                  </div>
                </div>
              )}
              {liveResults.length === 0 && (
                <div style={{textAlign:"center",padding:"80px 0",color:"rgba(255,255,255,0.2)"}}>No results found</div>
              )}
            </div>
          )}
        </section>
      )}

      {searched === false && (
        <section>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"24px"}}>
            <div>
              <h2 style={{fontFamily:"Bebas Neue,sans-serif",fontSize:"28px",color:"white",letterSpacing:"0.05em"}}>Trending Now</h2>
              <p style={{color:"rgba(255,255,255,0.3)",fontSize:"12px",marginTop:"4px"}}>Latest 2026 Yoruba releases</p>
            </div>
            <button onClick={() => { setQuery("latest Yoruba movie 2026"); searchYoutube("latest Yoruba movie 2026"); }}
              style={{fontSize:"12px",color:"#f5a623",border:"1px solid rgba(245,166,35,0.3)",padding:"6px 16px",borderRadius:"20px",background:"none",cursor:"pointer"}}>See all</button>
          </div>
          {trendingLoading ? (
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(155px,1fr))",gap:"14px"}}>
              {[...Array(10)].map((_,i) => <div key={i} style={{aspectRatio:"2/3",borderRadius:"12px"}} className="skeleton" />)}
            </div>
          ) : (
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(155px,1fr))",gap:"14px"}}>
              {trending.map(movie => <MovieCard key={movie.id} movie={movie} onClick={() => setSelectedMovie(movie)} />)}
            </div>
          )}
        </section>
      )}
    </main>
  );
}
