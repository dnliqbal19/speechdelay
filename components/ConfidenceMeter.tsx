type ConfidenceMeterProps = {
  score: number;
};

export default function ConfidenceMeter({ score }: ConfidenceMeterProps) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
      <h2 className="text-xl font-semibold text-white">Confidence Meter</h2>

      <div className="mt-4 rounded-full bg-slate-800">
        <div
          className="rounded-full bg-cyan-500 px-3 py-2 text-center text-sm font-semibold text-slate-950 transition-all"
          style={{ width: `${score}%` }}
        >
          {score}%
        </div>
      </div>

      <p className="mt-3 text-sm text-slate-400">
        This shows how confident and accurate the user's response is.
      </p>
    </div>
  );
}