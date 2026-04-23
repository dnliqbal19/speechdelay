type Mission = {
  text: string;
  completed: boolean;
};

export default function DailyMission() {
  const missions: Mission[] = [
    { text: "Say hello to the AI coach", completed: true },
    { text: "Practice ordering food politely", completed: false },
    { text: "Ask for help using a full sentence", completed: false },
  ];

  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
      <h2 className="text-xl font-semibold text-white">Daily Mission 🎯</h2>

      <p className="mt-2 text-sm text-slate-400">
        Complete these tasks to improve communication skills.
      </p>

      <div className="mt-4 space-y-3">
        {missions.map((mission, index) => (
          <div
            key={index}
            className="flex items-center justify-between rounded-2xl bg-slate-900/70 p-4"
          >
            <p className="text-sm text-slate-300">{mission.text}</p>

            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                mission.completed
                  ? "bg-green-500/20 text-green-300"
                  : "bg-yellow-500/20 text-yellow-300"
              }`}
            >
              {mission.completed ? "Done" : "Pending"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}