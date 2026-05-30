"use client";

import { useState } from "react";
import { UserPreferences } from "@/lib/scorer";
import { ScoredCar } from "@/lib/scorer";

const STEPS = [
  {
    id: "budget",
    question: "What's your budget?",
    subtitle: "We'll only show cars within your range",
    type: "budget",
  },
  {
    id: "useCase",
    question: "How will you mainly use the car?",
    subtitle: "Pick the one that fits best",
    type: "choice",
    options: [
      { value: "city", label: "City driving", icon: "🏙️", desc: "Daily commute, traffic, parking" },
      { value: "highway", label: "Highway trips", icon: "🛣️", desc: "Long drives, expressways" },
      { value: "family", label: "Family outings", icon: "👨‍👩‍👧‍👦", desc: "Weekend trips, school runs" },
      { value: "offroad", label: "Off-road / Adventure", icon: "🏔️", desc: "Rough terrain, hills" },
      { value: "daily", label: "All-round daily", icon: "🔄", desc: "Mix of everything" },
    ],
  },
  {
    id: "seating",
    question: "How many seats do you need?",
    subtitle: "Minimum number of passengers including driver",
    type: "choice",
    options: [
      { value: "2", label: "2–4 seats", icon: "👤", desc: "Just me or couple" },
      { value: "5", label: "5 seats", icon: "👥", desc: "Small family" },
      { value: "7", label: "7 seats", icon: "👨‍👩‍👧‍👦👶", desc: "Large family" },
    ],
  },
  {
    id: "fuelType",
    question: "Any fuel preference?",
    subtitle: "Or let us decide what's best",
    type: "choice",
    options: [
      { value: "any", label: "No preference", icon: "🤷", desc: "Show me the best options" },
      { value: "petrol", label: "Petrol", icon: "⛽", desc: "Widely available, smooth" },
      { value: "diesel", label: "Diesel", icon: "🛢️", desc: "Better for long distances" },
      { value: "electric", label: "Electric", icon: "⚡", desc: "Zero fuel cost" },
      { value: "cng", label: "CNG", icon: "💨", desc: "Lowest running cost" },
      { value: "hybrid", label: "Hybrid", icon: "🔋", desc: "Best of both worlds" },
    ],
  },
  {
    id: "priority",
    question: "What matters most to you?",
    subtitle: "We'll rank cars based on this",
    type: "choice",
    options: [
      { value: "safety", label: "Safety first", icon: "🛡️", desc: "NCAP ratings, airbags, ADAS" },
      { value: "mileage", label: "Fuel efficiency", icon: "💰", desc: "Low running cost" },
      { value: "features", label: "Features & tech", icon: "📱", desc: "Sunroof, screens, ADAS" },
      { value: "value", label: "Best value", icon: "⭐", desc: "Most car for the money" },
    ],
  },
];

const BUDGET_OPTIONS = [
  { label: "Under ₹8L", value: 8 },
  { label: "₹8L – ₹12L", value: 12 },
  { label: "₹12L – ₹18L", value: 18 },
  { label: "₹18L – ₹25L", value: 25 },
  { label: "₹25L – ₹35L", value: 35 },
  { label: "Above ₹35L", value: 50 },
];

type Answers = Partial<UserPreferences & { transmission: string }>;

export default function Home() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [results, setResults] = useState<ScoredCar[] | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [expandedCar, setExpandedCar] = useState<string | null>(null);

  const currentStep = STEPS[step];

  async function handleAnswer(key: string, value: string | number) {
    const updated = { ...answers, [key]: value };
    setAnswers(updated);

    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      // Last step — submit
      setLoading(true);
      try {
        const prefs: UserPreferences = {
          budget: updated.budget as number,
          fuelType: (updated.fuelType as UserPreferences["fuelType"]) || "any",
          useCase: updated.useCase as UserPreferences["useCase"],
          seating: Number(updated.seating) || 5,
          priority: updated.priority as UserPreferences["priority"],
          transmission: "any",
        };
        const res = await fetch("/api/recommend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(prefs),
        });
        const data = await res.json();
        setResults(data.results);
        setMessage(data.message);
      } finally {
        setLoading(false);
      }
    }
  }

  function restart() {
    setStep(0);
    setAnswers({});
    setResults(null);
    setMessage(null);
    setExpandedCar(null);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400 text-lg">Finding your perfect cars...</p>
        </div>
      </div>
    );
  }

  if (results !== null) {
    return <Results results={results} message={message} onRestart={restart} expandedCar={expandedCar} setExpandedCar={setExpandedCar} />;
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">
      {/* Header */}
      <header className="px-6 py-4 border-b border-gray-800">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <span className="text-2xl">🚗</span>
          <span className="font-bold text-lg text-white">CarFinder</span>
          <span className="text-gray-500 text-sm ml-auto">by CarDekho</span>
        </div>
      </header>

      {/* Progress */}
      <div className="px-6 pt-6 max-w-2xl mx-auto w-full">
        <div className="flex gap-1.5 mb-2">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                i <= step ? "bg-blue-500" : "bg-gray-800"
              }`}
            />
          ))}
        </div>
        <p className="text-gray-500 text-xs">Step {step + 1} of {STEPS.length}</p>
      </div>

      {/* Question */}
      <main className="flex-1 px-6 py-8 max-w-2xl mx-auto w-full">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white mb-1">{currentStep.question}</h1>
          <p className="text-gray-400">{currentStep.subtitle}</p>
        </div>

        {currentStep.type === "budget" ? (
          <div className="grid grid-cols-2 gap-3">
            {BUDGET_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => handleAnswer("budget", opt.value)}
                className="p-4 rounded-xl border border-gray-700 hover:border-blue-500 hover:bg-blue-500/10 text-left transition-all group"
              >
                <span className="font-semibold text-white group-hover:text-blue-400">{opt.label}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {currentStep.options?.map((opt) => (
              <button
                key={opt.value}
                onClick={() => handleAnswer(currentStep.id, opt.value)}
                className="p-4 rounded-xl border border-gray-700 hover:border-blue-500 hover:bg-blue-500/10 text-left transition-all group flex items-center gap-4"
              >
                <span className="text-2xl">{opt.icon}</span>
                <div>
                  <div className="font-semibold text-white group-hover:text-blue-400">{opt.label}</div>
                  <div className="text-sm text-gray-400">{opt.desc}</div>
                </div>
              </button>
            ))}
          </div>
        )}

        {step > 0 && (
          <button
            onClick={() => setStep(step - 1)}
            className="mt-6 text-gray-500 hover:text-gray-300 text-sm transition-colors"
          >
            ← Back
          </button>
        )}
      </main>
    </div>
  );
}

function Results({
  results,
  message,
  onRestart,
  expandedCar,
  setExpandedCar,
}: {
  results: ScoredCar[];
  message: string | null;
  onRestart: () => void;
  expandedCar: string | null;
  setExpandedCar: (id: string | null) => void;
}) {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <header className="px-6 py-4 border-b border-gray-800">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <span className="text-2xl">🚗</span>
          <span className="font-bold text-lg">CarFinder</span>
          <button
            onClick={onRestart}
            className="ml-auto text-sm text-blue-400 hover:text-blue-300 transition-colors"
          >
            Start over
          </button>
        </div>
      </header>

      <main className="px-6 py-8 max-w-2xl mx-auto">
        {message ? (
          <div className="text-center py-16">
            <p className="text-4xl mb-4">😕</p>
            <p className="text-gray-300 text-lg">{message}</p>
            <button
              onClick={onRestart}
              className="mt-6 px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-semibold transition-colors"
            >
              Try again with different filters
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <h1 className="text-2xl font-bold">Your shortlist is ready 🎯</h1>
              <p className="text-gray-400 mt-1">
                {results.length} cars matched your preferences, ranked by fit
              </p>
            </div>

            <div className="flex flex-col gap-4">
              {results.map((item, idx) => (
                <CarCard
                  key={item.car.id}
                  item={item}
                  rank={idx + 1}
                  isExpanded={expandedCar === item.car.id}
                  onToggle={() =>
                    setExpandedCar(expandedCar === item.car.id ? null : item.car.id)
                  }
                />
              ))}
            </div>

            <div className="mt-8 p-4 rounded-xl bg-gray-900 border border-gray-800 text-sm text-gray-400">
              💡 Tap any car to see pros, cons, and key features. Prices are approximate ex-showroom.
            </div>
          </>
        )}
      </main>
    </div>
  );
}

function CarCard({
  item,
  rank,
  isExpanded,
  onToggle,
}: {
  item: ScoredCar;
  rank: number;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const { car, matchReasons, warnings } = item;

  const fuelBadgeColor: Record<string, string> = {
    petrol: "bg-orange-500/20 text-orange-300",
    diesel: "bg-yellow-500/20 text-yellow-300",
    electric: "bg-green-500/20 text-green-300",
    hybrid: "bg-teal-500/20 text-teal-300",
    cng: "bg-blue-500/20 text-blue-300",
  };

  return (
    <div
      className={`rounded-2xl border transition-all duration-200 overflow-hidden cursor-pointer ${
        rank === 1
          ? "border-blue-500 bg-blue-500/5"
          : "border-gray-800 bg-gray-900 hover:border-gray-600"
      }`}
      onClick={onToggle}
    >
      <div className="p-5">
        <div className="flex items-start gap-4">
          {/* Color swatch / rank */}
          <div className="flex flex-col items-center gap-2 flex-shrink-0">
            <div
              className={`w-12 h-12 rounded-xl ${car.imageColor} flex items-center justify-center text-white font-bold text-lg`}
            >
              #{rank}
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-bold text-white text-lg leading-tight">
                  {car.make} {car.model}
                </h2>
                <p className="text-gray-400 text-sm">{car.variant}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="font-bold text-white">₹{car.price}L</div>
                <div className="text-xs text-gray-500">ex-showroom</div>
              </div>
            </div>

            {/* Badges */}
            <div className="flex flex-wrap gap-2 mt-3">
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${fuelBadgeColor[car.fuelType]}`}>
                {car.fuelType.toUpperCase()}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-gray-700 text-gray-300">
                {car.bodyType}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-gray-700 text-gray-300">
                {car.seating} seats
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-gray-700 text-gray-300">
                {"⭐".repeat(Math.floor(car.safetyRating))} {car.safetyRating}/5 safety
              </span>
            </div>

            {/* Match reasons */}
            {matchReasons.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {matchReasons.map((r) => (
                  <span key={r} className="text-xs px-2 py-0.5 rounded-full bg-green-500/15 text-green-400">
                    ✓ {r}
                  </span>
                ))}
              </div>
            )}

            {/* Warnings */}
            {warnings.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {warnings.map((w) => (
                  <span key={w} className="text-xs px-2 py-0.5 rounded-full bg-yellow-500/15 text-yellow-400">
                    ⚠ {w}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-3 text-right text-xs text-gray-600">
          {isExpanded ? "▲ Less" : "▼ More details"}
        </div>
      </div>

      {/* Expanded details */}
      {isExpanded && (
        <div className="px-5 pb-5 border-t border-gray-800 pt-4 grid grid-cols-1 gap-4">
          {/* Stats row */}
          <div className="grid grid-cols-3 gap-3">
            <Stat
              label={car.fuelType === "electric" ? "Range" : "Mileage"}
              value={car.fuelType === "electric" ? `${car.mileage}km` : `${car.mileage} kmpl`}
            />
            <Stat label="Maintenance" value={car.maintenanceCost} />
            <Stat label="Body" value={car.bodyType} />
          </div>

          {/* Features */}
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Key Features</p>
            <div className="flex flex-wrap gap-1.5">
              {car.features.map((f) => (
                <span key={f} className="text-xs px-2 py-1 rounded-lg bg-gray-800 text-gray-300">
                  {f}
                </span>
              ))}
            </div>
          </div>

          {/* Pros & Cons */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Pros</p>
              <ul className="space-y-1">
                {car.pros.map((p) => (
                  <li key={p} className="text-sm text-green-400 flex gap-1.5">
                    <span>+</span> {p}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Cons</p>
              <ul className="space-y-1">
                {car.cons.map((c) => (
                  <li key={c} className="text-sm text-red-400 flex gap-1.5">
                    <span>−</span> {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-gray-800 rounded-xl p-3 text-center">
      <div className="text-white font-semibold text-sm capitalize">{value}</div>
      <div className="text-gray-500 text-xs mt-0.5">{label}</div>
    </div>
  );
}
