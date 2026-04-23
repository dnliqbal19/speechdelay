"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import MoodCheck from "@/components/MoodCheck";
import AICoachCard from "@/components/AICoachCard";

type Scenario = {
  id: string;
  title: string;
  emoji: string;
  prompt: string;
  expectedKeywords: string[];
  suggestedReply: string;
};

type Message = {
  id: number;
  sender: "ai" | "user";
  text: string;
};

type ProgressItem = {
  scenario: string;
  score: number;
  feedback: string;
  transcript: string;
  time: string;
};

type Section = "home" | "practice" | "chatbot" | "progress";

type ChatbotMessage = {
  id: number;
  sender: "ai" | "user";
  text: string;
};

declare global {
  interface Window {
    webkitSpeechRecognition?: any;
    SpeechRecognition?: any;
  }
}

const scenarios: Scenario[] = [
  {
    id: "food",
    title: "Order Food",
    emoji: "🍽️",
    prompt: "Hi! Welcome. What would you like to order today?",
    expectedKeywords: ["saya", "nak", "nasi", "air"],
    suggestedReply: "Saya nak nasi goreng dan air.",
  },
  {
    id: "parent",
    title: "Talk to Parent",
    emoji: "🏠",
    prompt: "Can you tell your mother how you feel today?",
    expectedKeywords: ["saya", "rasa", "hari", "ini"],
    suggestedReply: "Saya rasa gembira hari ini.",
  },
  {
    id: "friend",
    title: "Talk to a Friend",
    emoji: "😊",
    prompt: "Say hello and ask your friend to play with you.",
    expectedKeywords: ["hai", "jom", "main"],
    suggestedReply: "Hai, jom main dengan saya.",
  },
  {
    id: "help",
    title: "Ask for Help",
    emoji: "🙋",
    prompt: "You need help. What would you say?",
    expectedKeywords: ["tolong", "bantu", "saya"],
    suggestedReply: "Tolong bantu saya.",
  },
];

function evaluateSpeech(input: string, scenario: Scenario) {
  const normalized = input.toLowerCase().trim();
  const matched = scenario.expectedKeywords.filter((word) =>
    normalized.includes(word)
  );

  const score = Math.min(
    100,
    Math.round((matched.length / scenario.expectedKeywords.length) * 100)
  );

  let feedback = "Good try! Keep practicing.";
  if (!normalized) {
    feedback = "Try speaking again. You can do it!";
  } else if (score >= 80) {
    feedback = "Excellent! Your answer is clear and suitable.";
  } else if (score >= 50) {
    feedback =
      "Nice job! Try adding a few more words to make the sentence clearer.";
  } else {
    feedback = `Good effort! Try something like: "${scenario.suggestedReply}"`;
  }

  return { score, feedback, matchedKeywords: matched };
}

function buildAIReply(userText: string, scenario: Scenario, score: number) {
if (!userText.trim()) {
    return "I could not hear you clearly. Try again slowly and confidently.";
  }

  if (score >= 80) {
    return "Amazing work! That sounded confident. Let's continue practicing together.";
  }

  if (score >= 50) {
    return `Good job. I understood you. Try saying it more fully like this: ${scenario.suggestedReply}`;
  }

  return `That's okay. Let's practice again. You can say: ${scenario.suggestedReply}`;
}

function generateChatbotReply(input: string) {
  const text = input.toLowerCase();

  if (text.includes("hai") || text.includes("hello") || text.includes("hi")) {
    return "Hai! Saya kawan AI awak. Saya sedia untuk bantu awak berlatih bercakap.";
  }

  if (text.includes("sedih")) {
    return "Tak apa. Awak boleh cerita perlahan-lahan. Saya dengar.";
  }

  if (text.includes("takut") || text.includes("malu")) {
    return "It's okay to feel that way. Kita boleh practice sama-sama sampai awak lebih yakin.";
  }

  if (text.includes("makan") || text.includes("order")) {
    return "Kalau nak order makanan, awak boleh cakap: Saya nak nasi goreng dan air.";
  }

  if (text.includes("tolong") || text.includes("help")) {
    return "Bagus. Awak boleh cakap dengan sopan: Tolong bantu saya.";
  }

  if (text.includes("nama")) {
    return "Awak boleh perkenalkan diri macam ni: Hai, nama saya Ali.";
  }

  return "Bagus! Teruskan bercakap dengan saya. Saya akan bantu awak langkah demi langkah.";
}

export default function Home() {
  const [activeSection, setActiveSection] = useState<Section>("home");

  const [selectedMood, setSelectedMood] = useState("Happy");
  function buildAIReply(userText: string, scenario: Scenario, score: number) {

  if (selectedMood === "Sad") {
    return "It's okay to feel sad. I'm here with you 💙";
  }

  if (selectedMood === "Nervous") {
    return "Don't worry. Take a deep breath. You can do it 😊";
  }

  if (selectedMood === "Happy") {
    return "Great energy! Let's keep going! 🎉";
  }

  if (!userText.trim()) {
    return "I could not hear you clearly. Try again slowly.";
  }

  if (score >= 80) {
    return "Amazing work! That was very clear!";
  }

  if (score >= 50) {
    return `Good job. Try saying: ${scenario.suggestedReply}`;
  }

  return `Let's try again: ${scenario.suggestedReply}`;
}
  const [selectedScenario, setSelectedScenario] = useState<Scenario>(scenarios[0]);
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, sender: "ai", text: scenarios[0].prompt },
  ]);
  const [input, setInput] = useState("");
  const [feedback, setFeedback] = useState("Your speaking feedback will appear here.");
  const [currentScore, setCurrentScore] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [isSpeechSupported, setIsSpeechSupported] = useState(false);
  const [progress, setProgress] = useState<ProgressItem[]>([]);
  const recognitionRef = useRef<any>(null);
  const messageIdRef = useRef(2);

  const [chatbotInput, setChatbotInput] = useState("");
  const [chatbotMessages, setChatbotMessages] = useState<ChatbotMessage[]>([
    {
      id: 1,
      sender: "ai",
      text: "Hai! Saya AI chatbot awak. Cuba sembang dengan saya 😊",
    },
  ]);
  const chatbotIdRef = useRef(2);

  useEffect(() => {
    const SpeechRecognition =
      typeof window !== "undefined"
        ? window.SpeechRecognition || window.webkitSpeechRecognition
        : null;

    if (SpeechRecognition) {
      setIsSpeechSupported(true);
      const recognition = new SpeechRecognition();
      recognition.lang = "ms-MY";
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = () => setIsListening(false);
      recognition.onresult = (event: any) => {
        const transcript = event.results?.[0]?.[0]?.transcript || "";
        setInput(transcript);
        handleUserSubmission(transcript);
      };

      recognitionRef.current = recognition;
    }
  }, [selectedScenario]);

  function switchScenario(scenario: Scenario) {
    setSelectedScenario(scenario);
    setMessages([{ id: 1, sender: "ai", text: scenario.prompt }]);
    setInput("");
    setFeedback("Your speaking feedback will appear here.");
    setCurrentScore(0);
    setActiveSection("practice");
  }

  function handleUserSubmission(customText?: string) {
    const userText = (customText ?? input).trim();
    const { score, feedback } = evaluateSpeech(userText, selectedScenario);
    const aiReply = buildAIReply(userText, selectedScenario, score);

    const userMessage: Message = {
      id: messageIdRef.current++,
      sender: "user",
      text: userText || "[No speech detected]",
    };

    const aiMessage: Message = {
      id: messageIdRef.current++,
      sender: "ai",
      text: aiReply,
    };

    setMessages((prev) => [...prev, userMessage, aiMessage]);
    setFeedback(feedback);
    setCurrentScore(score);
    setInput("");

    const newProgress: ProgressItem = {
      scenario: selectedScenario.title,
      score,
      feedback,
      transcript: userText || "No speech detected",
      time: new Date().toLocaleString(),
    };

    setProgress((prev) => [newProgress, ...prev].slice(0, 8));
  }

  function startListening() {
    if (!recognitionRef.current) return;
    recognitionRef.current.start();
  }

  function handleChatbotSend() {
    if (!chatbotInput.trim()) return;

    const userMessage: ChatbotMessage = {
      id: chatbotIdRef.current++,
      sender: "user",
      text: chatbotInput,
    };

    const aiMessage: ChatbotMessage = {
      id: chatbotIdRef.current++,
      sender: "ai",
      text: generateChatbotReply(chatbotInput),
    };

    setChatbotMessages((prev) => [...prev, userMessage, aiMessage]);
    setChatbotInput("");
  }

  const avgScore = useMemo(() => {
    if (!progress.length) return 0;
    const total = progress.reduce((sum, item) => sum + item.score, 0);
    return Math.round(total / progress.length);
  }, [progress]);

  const totalSessions = progress.length;
  const bestScore = progress.length ? Math.max(...progress.map((p) => p.score)) : 0;

  const navButtonClass = (section: Section) =>
    `rounded-2xl px-4 py-2 text-sm font-medium transition ${
      activeSection === section
        ? "bg-cyan-500 text-slate-950"
        : "bg-white/10 text-white hover:bg-white/20"
    }`;

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="mx-auto max-w-7xl px-6 py-6">
        <nav className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-white/10 bg-white/5 p-4">
          <div>
            <h1 className="text-2xl font-bold">SpeakBuddy AI</h1>
            <p className="text-sm text-slate-400">
              AI-Powered Communication and Social Support Platform
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button onClick={() => setActiveSection("home")} className={navButtonClass("home")}>
              Home
            </button>
            <button
              onClick={() => setActiveSection("practice")}
              className={navButtonClass("practice")}
            >
              Speech Practice
            </button>
            <button
              onClick={() => setActiveSection("chatbot")}
              className={navButtonClass("chatbot")}
            >
              AI Chatbot
            </button>
            <button
              onClick={() => setActiveSection("progress")}
              className={navButtonClass("progress")}
            >
              Progress
            </button>
          </div>
        </nav>

        {activeSection === "home" && (
          <section className="space-y-6">
            <MoodCheck selectedMood={selectedMood} onSelectMood={setSelectedMood} />
            <AICoachCard mood={selectedMood} />
            <div className="grid gap-6 rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl md:grid-cols-[1.4fr_0.9fr]">
              <div>
                <p className="mb-3 inline-flex rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-1 text-sm text-cyan-300">
                  Supportive AI for Special Needs Youth
                </p>
                <h2 className="text-4xl font-bold tracking-tight md:text-5xl">
                  Practice Speaking with Confidence
                </h2>
                <p className="mt-4 max-w-2xl text-lg text-slate-300">
                  A supportive communication coach for youth with Down syndrome,
                  speech delay, and communication disorders.
                </p>

                <div className="mt-6 flex flex-wrap gap-3 text-sm text-slate-300">
                  <span className="rounded-full bg-white/10 px-4 py-2">🎤 Voice Practice</span>
                  <span className="rounded-full bg-white/10 px-4 py-2">💬 AI Chatbot</span>
                  <span className="rounded-full bg-white/10 px-4 py-2">🧠 Supportive Feedback</span>
                  <span className="rounded-full bg-white/10 px-4 py-2">📈 Parent Progress</span>
                </div>

                <div className="mt-8 flex flex-wrap gap-3">
                  <button
                    onClick={() => setActiveSection("practice")}
                    className="rounded-2xl bg-cyan-500 px-5 py-3 font-semibold text-slate-950"
                  >
                    Start Practice
                  </button>
                  <button
                    onClick={() => setActiveSection("chatbot")}
                    className="rounded-2xl border border-white/10 bg-white/10 px-5 py-3 font-semibold"
                  >
                    Open AI Chatbot
                  </button>
                </div>
              </div>

              <div className="grid gap-4 rounded-3xl bg-slate-900/80 p-6">
                <div className="rounded-2xl bg-white/5 p-4">
                  <p className="text-sm text-slate-400">Sessions</p>
                  <p className="mt-1 text-2xl font-bold">{totalSessions}</p>
                </div>
                <div className="rounded-2xl bg-white/5 p-4">
                  <p className="text-sm text-slate-400">Average Score</p>
                  <p className="mt-1 text-2xl font-bold">{avgScore}%</p>
                </div>
                <div className="rounded-2xl bg-white/5 p-4">
                  <p className="text-sm text-slate-400">Best Score</p>
                  <p className="mt-1 text-2xl font-bold">{bestScore}%</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="mb-4 text-2xl font-semibold">Quick Scenarios</h3>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {scenarios.map((scenario) => (
                  <button
                    key={scenario.id}
                    onClick={() => switchScenario(scenario)}
                    className="rounded-3xl border border-white/10 bg-white/5 p-5 text-left transition hover:bg-white/10"
                  >
                    <p className="text-lg font-semibold">
                      {scenario.emoji} {scenario.title}
                    </p>
                    <p className="mt-2 text-sm text-slate-400">{scenario.suggestedReply}</p>
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {activeSection === "practice" && (
  <section className="grid gap-6 lg:grid-cols-[280px_1fr_340px]">

    {/* 🔵 LEFT — SCENARIOS */}
    <aside className="rounded-3xl border border-white/10 bg-white/5 p-5">
      <h2 className="text-xl font-semibold">Practice Modes</h2>
      <p className="mt-2 text-sm text-slate-400">
        Choose a real-life scenario and start speaking with AI support.
      </p>

      <div className="mt-5 space-y-3">
        {scenarios.map((scenario) => {
          const active = selectedScenario.id === scenario.id;
          return (
            <button
              key={scenario.id}
              onClick={() => switchScenario(scenario)}
              className={`w-full rounded-2xl border p-4 text-left transition ${
                active
                  ? "border-cyan-400 bg-cyan-400/10"
                  : "border-white/10 bg-white/5 hover:bg-white/10"
              }`}
            >
              <p className="text-lg font-semibold">
                {scenario.emoji} {scenario.title}
              </p>
              <p className="mt-1 text-sm text-slate-400">
                {scenario.suggestedReply}
              </p>
            </button>
          );
        })}
      </div>
    </aside>

    {/* 🟢 CENTER — AINA CHAT */}
    <section className="rounded-3xl border border-white/10 bg-white/5 p-5 flex flex-col h-[620px]">

      {/* 🔥 AINA HEADER */}
      <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-cyan-500 text-lg font-bold text-slate-950">
            AI
          </div>
          <div>
            <h2 className="text-xl font-semibold text-white">Aina (AI Coach)</h2>
            <p className="text-sm text-slate-400">
              Supportive • Friendly • Patient
            </p>
          </div>
        </div>

        <span className="rounded-full bg-cyan-400/10 px-4 py-2 text-sm text-cyan-300">
          Score: {currentScore}%
        </span>
      </div>

      {/* 🔥 CHAT AREA */}
      <div className="mt-5 flex-1 space-y-4 overflow-y-auto rounded-2xl bg-slate-900/70 p-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow ${
              message.sender === "ai"
                ? "bg-cyan-500/15 text-cyan-100"
                : "ml-auto bg-white/10 text-white"
            }`}
          >
            <p className="mb-1 text-xs uppercase tracking-wide text-slate-400">
              {message.sender === "ai" ? "Aina" : "You"}
            </p>
            <p>{message.text}</p>
          </div>
        ))}
      </div>

      {/* 🔥 INPUT (STICK BOTTOM) */}
      <div className="mt-4 rounded-2xl bg-slate-900/60 p-4">
        <label className="mb-2 block text-sm text-slate-400">
          Type or speak your answer
        </label>

        <div className="flex flex-col gap-3 md:flex-row">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Example: Saya nak nasi goreng dan air"
            className="flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none placeholder:text-slate-500 focus:border-cyan-400"
          />

          <button
            onClick={() => handleUserSubmission()}
            className="rounded-2xl bg-cyan-500 px-5 py-3 font-semibold text-slate-950 transition hover:scale-[1.02]"
          >
            Send
          </button>

          <button
            onClick={startListening}
            disabled={!isSpeechSupported || isListening}
            className="rounded-2xl border border-cyan-400/40 bg-cyan-400/10 px-5 py-3 font-semibold text-cyan-200 transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isListening ? "Listening..." : "🎤 Speak"}
          </button>
        </div>

        {!isSpeechSupported && (
          <p className="mt-3 text-sm text-amber-300">
            Speech recognition is not supported in this browser. You can still type your answer.
          </p>
        )}
      </div>
    </section>

    {/* 🟡 RIGHT — (TAK SENTUH, BIAR KOD KAU) */}
    
            <aside className="space-y-6">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <h2 className="text-xl font-semibold">AI Feedback</h2>
                <div className="mt-4 rounded-2xl bg-slate-900/70 p-4">
                  <p className="text-sm leading-7 text-slate-300">{feedback}</p>
                </div>
                <div className="mt-4 rounded-2xl bg-cyan-400/10 p-4 text-sm text-cyan-100">
                  <p className="font-medium">Suggested answer</p>
                  <p className="mt-2">{selectedScenario.suggestedReply}</p>
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <h2 className="text-xl font-semibold">Quick Progress</h2>
                <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-2xl bg-slate-900/70 p-4">
                    <p className="text-sm text-slate-400">Sessions</p>
                    <p className="mt-1 text-xl font-bold">{totalSessions}</p>
                  </div>
                  <div className="rounded-2xl bg-slate-900/70 p-4">
                    <p className="text-sm text-slate-400">Average</p>
                    <p className="mt-1 text-xl font-bold">{avgScore}%</p>
                  </div>
                  <div className="rounded-2xl bg-slate-900/70 p-4">
                    <p className="text-sm text-slate-400">Best</p>
                    <p className="mt-1 text-xl font-bold">{bestScore}%</p>
                  </div>
                </div>
              </div>
            </aside>
          </section>
        )}

        {activeSection === "chatbot" && (
          <section className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <div className="mb-5 border-b border-white/10 pb-4">
              <h2 className="text-3xl font-semibold">AI Chatbot Companion</h2>
              <p className="mt-2 text-slate-400">
                A friendly AI friend that helps users practice simple conversation.
              </p>
            </div>

            <div className="h-[420px] space-y-4 overflow-y-auto rounded-2xl bg-slate-900/70 p-4">
              {chatbotMessages.map((message) => (
                <div
                  key={message.id}
                  className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                    message.sender === "ai"
                      ? "bg-cyan-500/15 text-cyan-100"
                      : "ml-auto bg-white/10 text-white"
                  }`}
                >
                  <p className="mb-1 text-xs uppercase tracking-wide text-slate-400">
                    {message.sender === "ai" ? "AI" : "User"}
                  </p>
                  <p>{message.text}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-col gap-3 md:flex-row">
              <input
                type="text"
                placeholder="Type your message here..."
                value={chatbotInput}
                onChange={(e) => setChatbotInput(e.target.value)}
                className="flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none placeholder:text-slate-500 focus:border-cyan-400"
              />
              <button
                onClick={handleChatbotSend}
                className="rounded-2xl bg-cyan-500 px-5 py-3 font-semibold text-slate-950 hover:opacity-90"
              >
                Send
              </button>
            </div>
          </section>
        )}

        {activeSection === "progress" && (
          <section className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <div className="mb-6">
              <h2 className="text-3xl font-semibold">Parent Progress Dashboard</h2>
              <p className="mt-2 text-slate-400">
                Track recent sessions and communication improvement.
              </p>
            </div>

            <div className="mb-6 grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl bg-slate-900/70 p-5">
                <p className="text-sm text-slate-400">Total Sessions</p>
                <p className="mt-2 text-3xl font-bold">{totalSessions}</p>
              </div>
              <div className="rounded-2xl bg-slate-900/70 p-5">
                <p className="text-sm text-slate-400">Average Score</p>
                <p className="mt-2 text-3xl font-bold">{avgScore}%</p>
              </div>
              <div className="rounded-2xl bg-slate-900/70 p-5">
                <p className="text-sm text-slate-400">Best Score</p>
                <p className="mt-2 text-3xl font-bold">{bestScore}%</p>
              </div>
            </div>

            <div className="space-y-3">
              {progress.length === 0 ? (
                <div className="rounded-2xl bg-slate-900/70 p-4 text-sm text-slate-400">
                  No sessions yet. Start speaking to generate progress data.
                </div>
              ) : (
                progress.map((item, index) => (
                  <div key={index} className="rounded-2xl bg-slate-900/70 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold">{item.scenario}</p>
                      <span className="rounded-full bg-white/10 px-3 py-1 text-xs">
                        {item.score}%
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-300">“{item.transcript}”</p>
                    <p className="mt-2 text-xs text-slate-400">{item.feedback}</p>
                    <p className="mt-2 text-[11px] text-slate-500">{item.time}</p>
                  </div>
                ))
              )}
            </div>
          </section>
        )}
      </section>
    </main>
  );
}