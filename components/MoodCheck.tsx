type MoodCheckProps = {
  selectedMood: string;
  onSelectMood: (mood: string) => void;
};

const moods = ["Happy", "Nervous", "Sad", "Excited"];

export default function MoodCheck({ selectedMood, onSelectMood }: MoodCheckProps) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
      <h2 className="text-xl font-semibold text-white">Mood Check</h2>
      <p className="mt-2 text-sm text-slate-400">
        How are you feeling today before practice?
      </p>

      <div className="mt-4 flex flex-wrap gap-3">
        {moods.map((mood) => (
          <button
            key={mood}
            onClick={() => onSelectMood(mood)}
            className={`rounded-2xl px-4 py-2 text-sm font-medium transition ${
              selectedMood === mood
                ? "bg-cyan-500 text-slate-950"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            {mood}
          </button>
        ))}
      </div>
    </div>
  );
}