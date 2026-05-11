import { useState, useEffect } from "react";
import MovieCard from "../components/MovieCard";
import MovieModal from "../components/MovieModal";

export default function Watchlist() {
  const [watchlist, setWatchlist] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("watchlist") || "[]");
    setWatchlist(saved);
  }, []);

  function removeFromWatchlist(movie) {
    const updated = watchlist.filter(m => m.youtubeId !== movie.youtubeId);
    localStorage.setItem("watchlist", JSON.stringify(updated));
    setWatchlist(updated);
  }

  return (
    <main className="min-h-screen px-6 md:px-12 py-10" style={{maxWidth:"1400px",margin:"0 auto"}}>
      {selectedMovie && <MovieModal movie={selectedMovie} onClose={() => setSelectedMovie(null)} />}
      <div className="max-w-6xl mx-auto">
        <div className="mb-10">
          <h1 className="text-4xl font-black text-white mb-2">My Watchlist</h1>
          <p className="text-white/40 text-sm">{watchlist.length} {watchlist.length === 1 ? "film" : "films"} saved</p>
        </div>
        {watchlist.length === 0 ? (
          <div className="text-center py-32">
            <p className="text-6xl mb-4">🎬</p>
            <p className="text-white/40 text-lg mb-2">Your watchlist is empty</p>
            <p className="text-white/20 text-sm">Click any movie and press + Watchlist to save it here</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {watchlist.map((movie) => (
              <div key={movie.youtubeId} className="relative group">
                <MovieCard movie={movie} onClick={() => setSelectedMovie(movie)} />
                <button
                  onClick={() => removeFromWatchlist(movie)}
                  className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-all bg-red-500/80 hover:bg-red-500 text-white text-xs px-2 py-1 rounded-lg"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}