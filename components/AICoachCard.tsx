type AICoachCardProps = {
  mood: string;
};

export default function AICoachCard({ mood }: AICoachCardProps) {
  function getMessage() {
    switch (mood) {
      case "Nervous":
        return "It's okay to feel nervous. Let's practice slowly together.";
      case "Sad":
        return "I'm here for you. You can speak to me anytime.";
      case "Excited":
        return "Great energy! Let's practice and have fun!";
      default:
        return "Hi! I'm your AI coach. Let's start practicing together.";
    }
  }

  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-cyan-500 text-xl font-bold text-slate-950">
          AI
        </div>

        <div>
          <h2 className="text-lg font-semibold text-white">Aina (AI Coach)</h2>
          <p className="text-sm text-slate-400">Supportive • Friendly • Patient</p>
        </div>
      </div>

      <div className="mt-4 rounded-2xl bg-slate-900/70 p-4">
        <p className="text-sm text-slate-300">{getMessage()}</p>
      </div>
    </div>
  );
}