import { useState, useEffect } from "react";
import MovieCard from "../components/MovieCard";
import MovieModal from "../components/MovieModal";

const GENRES = [
  { label: "Action & Adventure", query: "Yoruba action movie 2024", emoji: "⚔️" },
  { label: "Romance", query: "Yoruba romance love movie", emoji: "❤️" },
  { label: "Drama", query: "Yoruba drama movie", emoji: "🎭" },
  { label: "Comedy", query: "Yoruba comedy funny movie", emoji: "😂" },
  { label: "Classic", query: "classic old Yoruba movie 2010", emoji: "🎞️" },
];

function getContinueWatching() {
  const all = JSON.parse(localStorage.getItem("continueWatching") || "{}");
  const watchlist = JSON.parse(localStorage.getItem("watchlist") || "[]");
  const entries = Object.entries(all)
    .filter(([id, data]) => data.seconds > 10)
    .sort((a, b) => b[1].savedAt - a[1].savedAt)
    .slice(0, 10);
  return entries.map(([ytId, data]) => {
    const wl = watchlist.find(m => m.youtubeId === ytId);
    const meta = JSON.parse(localStorage.getItem("movieMeta") || "{}")[ytId];
    return {
      id: "yt-" + ytId, youtubeId: ytId,
      title: wl?.title || meta?.title || "Unknown Movie",
      thumbnail: `https://img.youtube.com/vi/${ytId}/mqdefault.jpg`,
      year: wl?.year || null, genre: wl?.genre || "Yoruba",
      director: "", cast: [], description: wl?.description || "",
      rating: "", tags: wl?.tags || ["yoruba"],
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

function MovieRow({ title, emoji, query, onMovieClick }) {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch((import.meta.env.VITE_API_URL || "https://ojuiboju-production.up.railway.app") + "/api/youtube-search?q=" + encodeURIComponent(query))
      .then(r => r.json())
      .then(data => {
        setMovies((data.videos || []).map(v => ({
          id: "yt-" + v.id, title: v.title, year: v.year || null, genre: "Yoruba",
          director: "", cast: [], description: v.title,
          thumbnail: v.thumbnail, rating: "", tags: ["yoruba"], youtubeId: v.id,
        })));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [query]);

  return (
    <section style={{ marginBottom: "40px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
        <h2 style={{ fontFamily: "Bebas Neue,sans-serif", fontSize: "22px", color: "white", letterSpacing: "0.05em" }}>
          {emoji} {title}
        </h2>
        <span style={{ color: "rgba(255,255,255,0.3)", fontSize: "11px" }}>View All →</span>
      </div>
      {loading ? (
        <div style={{ display: "flex", gap: "10px", overflowX: "auto", paddingBottom: "8px" }}>
          {[...Array(6)].map((_, i) => (
            <div key={i} style={{ flexShrink: 0, width: "140px", aspectRatio: "2/3", borderRadius: "10px", background: "rgba(255,255,255,0.05)" }} className="skeleton" />
          ))}
        </div>
      ) : (
        <div style={{ display: "flex", gap: "10px", overflowX: "auto", paddingBottom: "8px", WebkitOverflowScrolling: "touch" }} className="hide-scrollbar">
          {movies.map(movie => (
            <div key={movie.id} style={{ flexShrink: 0, width: "140px" }}>
              <MovieCard movie={movie} onClick={() => onMovieClick(movie)} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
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
    fetch((import.meta.env.VITE_API_URL || "https://ojuiboju-production.up.railway.app") + "/api/youtube-search?q=latest+Yoruba+movie+2026")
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
    fetch((import.meta.env.VITE_API_URL || "https://ojuiboju-production.up.railway.app") + "/api/youtube-search?q=" + encodeURIComponent(q))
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
    <main style={{ minHeight: "100vh", padding: "0 0 64px", maxWidth: "100%", overflowX: "hidden" }}>
      {selectedMovie && (
        <MovieModal movie={selectedMovie} onClose={() => {
          setSelectedMovie(null);
          setContinueWatching(getContinueWatching());
        }} />
      )}

      {/* HERO BANNER */}
      <div style={{ position: "relative", width: "100%", minHeight: "380px", overflow: "hidden", marginBottom: "32px" }}>
        {/* Background collage from trending thumbnails */}
        <div style={{ position: "absolute", inset: 0, display: "grid", gridTemplateColumns: "repeat(5,1fr)", gridTemplateRows: "repeat(2,1fr)", gap: "3px", opacity: 0.35 }}>
          {trending.slice(0, 10).map((m, i) => (
            <img key={i} src={m.thumbnail} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ))}
        </div>
        {/* Gradient overlay */}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(8,4,15,0.3) 0%, rgba(8,4,15,0.7) 60%, rgba(8,4,15,1) 100%)" }} />
        {/* Hero content */}
        <div style={{ position: "relative", zIndex: 2, textAlign: "center", padding: "60px 20px 40px" }}>
          <p style={{ color: "#f5a623", fontSize: "11px", fontWeight: "600", letterSpacing: "0.3em", marginBottom: "12px", textTransform: "uppercase" }}>Yoruba Film Discovery</p>
          <h1 style={{ fontSize: "clamp(2.2rem,6vw,5rem)", fontFamily: "Bebas Neue,sans-serif", fontWeight: "900", color: "white", marginBottom: "12px", lineHeight: "1.05", letterSpacing: "0.02em" }}>
            Watch the Best<br /><span style={{ color: "#f5a623" }}>Yoruba Films</span>
          </h1>
          <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "14px", marginBottom: "28px", lineHeight: "1.7" }}>
            Stream thousands of Yoruba movies — from timeless classics to the hottest 2026 releases.
          </p>
          <div style={{ display: "flex", gap: "8px", maxWidth: "520px", margin: "0 auto 14px" }}>
            <input value={query} onChange={e => setQuery(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter" && query.trim()) searchYoutube(query); }}
              placeholder="Search movies, actors, year (e.g. 2015)..."
              style={{ flex: 1, background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "14px", padding: "13px 18px", color: "white", fontSize: "14px", outline: "none", backdropFilter: "blur(10px)" }} />
            <button onClick={() => { if (query.trim()) searchYoutube(query); }}
              style={{ padding: "13px 22px", borderRadius: "14px", background: "#f5a623", color: "#08040f", fontWeight: "800", fontSize: "14px", cursor: "pointer", whiteSpace: "nowrap", border: "none", boxShadow: "0 0 20px rgba(245,166,35,0.4)" }}>
              Search
            </button>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "7px", justifyContent: "center" }}>
            {["Odunlade Adekola", "Femi Adebayo", "Mercy Johnson", "2026 Movies", "2015 Movies", "2010 Movies", "Classic Yoruba"].map(tag => (
              <button key={tag} onClick={() => { setQuery(tag); searchYoutube(tag); }}
                style={{ fontSize: "11px", padding: "5px 12px", borderRadius: "20px", background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.7)", cursor: "pointer", backdropFilter: "blur(8px)" }}>
                {tag}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ padding: "0 16px" }}>

        {/* CONTINUE WATCHING */}
        {!searched && continueWatching.length > 0 && (
          <section style={{ marginBottom: "40px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
              <div>
                <h2 style={{ fontFamily: "Bebas Neue,sans-serif", fontSize: "22px", color: "white", letterSpacing: "0.05em" }}>▶ Continue Watching</h2>
                <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "11px", marginTop: "2px" }}>Pick up where you left off</p>
              </div>
              <button onClick={() => { localStorage.removeItem("continueWatching"); setContinueWatching([]); }}
                style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", border: "1px solid rgba(255,255,255,0.1)", padding: "4px 12px", borderRadius: "20px", background: "none", cursor: "pointer" }}>
                Clear all
              </button>
            </div>
            <div style={{ display: "flex", gap: "10px", overflowX: "auto", paddingBottom: "8px", WebkitOverflowScrolling: "touch" }} className="hide-scrollbar">
              {continueWatching.map(movie => (
                <div key={movie.id} style={{ flexShrink: 0, width: "140px", position: "relative" }} onClick={() => setSelectedMovie(movie)}>
                  <MovieCard movie={movie} onClick={() => {}} />
                  <div style={{ position: "absolute", bottom: "44px", left: 0, right: 0, height: "3px", background: "rgba(255,255,255,0.1)" }}>
                    <div style={{ height: "100%", width: "40%", background: "#f5a623", borderRadius: "2px" }} />
                  </div>
                  <div style={{ position: "absolute", top: "6px", right: "6px", background: "rgba(245,166,35,0.9)", color: "#08040f", fontSize: "9px", fontWeight: "700", padding: "2px 6px", borderRadius: "6px", pointerEvents: "none", zIndex: 2 }}>
                    ▶ {formatTime(movie.savedSeconds)}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* SEARCH RESULTS */}
        {searched && (
          <section style={{ marginBottom: "40px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
              <h2 style={{ fontFamily: "Bebas Neue,sans-serif", fontSize: "22px", color: "white", letterSpacing: "0.05em" }}>Search Results</h2>
              <button onClick={() => { setSearched(false); setLiveResults([]); setQuery(""); }}
                style={{ fontSize: "12px", color: "#f5a623", border: "1px solid rgba(245,166,35,0.3)", padding: "4px 14px", borderRadius: "20px", background: "none", cursor: "pointer" }}>Clear</button>
            </div>
            {liveLoading ? (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(140px,1fr))", gap: "12px" }}>
                {[...Array(10)].map((_, i) => <div key={i} style={{ aspectRatio: "2/3", borderRadius: "12px" }} className="skeleton" />)}
              </div>
            ) : (
              <div>
                {newReleases.length > 0 && (
                  <div style={{ marginBottom: "28px" }}>
                    <p style={{ color: "#f5a623", fontSize: "11px", fontWeight: "600", letterSpacing: "0.15em", marginBottom: "14px", textTransform: "uppercase" }}>New Releases ({newReleases.length})</p>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(140px,1fr))", gap: "12px" }}>
                      {newReleases.map(movie => <MovieCard key={movie.id} movie={movie} onClick={() => setSelectedMovie(movie)} />)}
                    </div>
                  </div>
                )}
                {classics.length > 0 && (
                  <div>
                    <p style={{ color: "rgba(255,255,255,0.35)", fontSize: "11px", fontWeight: "600", letterSpacing: "0.15em", marginBottom: "14px", textTransform: "uppercase" }}>Classic Films ({classics.length})</p>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(140px,1fr))", gap: "12px" }}>
                      {classics.map(movie => <MovieCard key={movie.id} movie={movie} onClick={() => setSelectedMovie(movie)} />)}
                    </div>
                  </div>
                )}
                {liveResults.length === 0 && (
                  <div style={{ textAlign: "center", padding: "60px 0", color: "rgba(255,255,255,0.2)" }}>No results found</div>
                )}
              </div>
            )}
          </section>
        )}

        {/* TRENDING + GENRE ROWS */}
        {!searched && (
          <>
            {/* Trending Now */}
            <section style={{ marginBottom: "40px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
                <div>
                  <h2 style={{ fontFamily: "Bebas Neue,sans-serif", fontSize: "22px", color: "white", letterSpacing: "0.05em" }}>🔥 Trending Now</h2>
                  <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "11px", marginTop: "2px" }}>Latest 2026 Yoruba releases</p>
                </div>
                <button onClick={() => { setQuery("latest Yoruba movie 2026"); searchYoutube("latest Yoruba movie 2026"); }}
                  style={{ fontSize: "11px", color: "#f5a623", border: "1px solid rgba(245,166,35,0.3)", padding: "5px 14px", borderRadius: "20px", background: "none", cursor: "pointer" }}>
                  See all
                </button>
              </div>
              {trendingLoading ? (
                <div style={{ display: "flex", gap: "10px", overflowX: "auto", paddingBottom: "8px" }}>
                  {[...Array(8)].map((_, i) => <div key={i} style={{ flexShrink: 0, width: "140px", aspectRatio: "2/3", borderRadius: "10px" }} className="skeleton" />)}
                </div>
              ) : (
                <div style={{ display: "flex", gap: "10px", overflowX: "auto", paddingBottom: "8px", WebkitOverflowScrolling: "touch" }} className="hide-scrollbar">
                  {trending.map(movie => (
                    <div key={movie.id} style={{ flexShrink: 0, width: "140px" }}>
                      <MovieCard movie={movie} onClick={() => setSelectedMovie(movie)} />
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Genre Rows */}
            {GENRES.map(g => (
              <MovieRow key={g.query} title={g.label} emoji={g.emoji} query={g.query} onMovieClick={setSelectedMovie} />
            ))}
          </>
        )}
      </div>

      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .skeleton { background: linear-gradient(90deg, rgba(255,255,255,0.05) 25%, rgba(255,255,255,0.1) 50%, rgba(255,255,255,0.05) 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; }
        @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
      `}</style>
    </main>
  );
}
