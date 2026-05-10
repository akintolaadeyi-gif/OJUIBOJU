export default function SearchBar({ value, onChange }) {
  return (
    <div className="relative w-full max-w-2xl mx-auto">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search Yoruba movies, actors, directors..."
        className="w-full bg-white/5 border border-white/10 rounded-xl pl-6 pr-4 py-3.5
          text-white placeholder:text-white/30 text-sm focus:outline-none
          focus:border-yoruba-gold/50 transition-all"
      />
    </div>
  );
}
