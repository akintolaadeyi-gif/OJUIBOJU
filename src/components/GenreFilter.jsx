export default function GenreFilter({ genres, selected, onSelect }) {
  return (
    <div className="flex gap-2 flex-wrap justify-center">
      {genres.map((genre) => (
        <button
          key={genre}
          onClick={() => onSelect(genre)}
          className={selected === genre ? "px-4 py-1.5 rounded-full text-sm border bg-yoruba-gold text-yoruba-deep border-yoruba-gold font-medium" : "px-4 py-1.5 rounded-full text-sm border bg-white/5 text-white/60 border-white/10 hover:text-white"}
        >
          {genre}
        </button>
      ))}
    </div>
  );
}