import React from "react";
import { ArrowRight, Clock, Compass, MapPin, ShieldAlert } from "lucide-react";
import type {
  DifficultyId,
  Expedition,
  PlayableCharacter,
} from "../types/game";
import { DIFFICULTY_CONFIG } from "../engine/physiology";
import { resolveAssetUrl } from "../utils/sceneMedia";

interface CinematicJourneyIntroProps {
  playerName: string;
  character: PlayableCharacter;
  difficulty: DifficultyId;
  expedition: Expedition;
  onDepart: () => void;
  onBack: () => void;
}

export const CinematicJourneyIntro: React.FC<CinematicJourneyIntroProps> = ({
  playerName,
  character,
  difficulty,
  expedition,
  onDepart,
  onBack,
}) => {
  const [step, setStep] = React.useState(0);
  const [imgFailed, setImgFailed] = React.useState(false);
  const [portraitFailed, setPortraitFailed] = React.useState(false);

  React.useEffect(() => {
    setPortraitFailed(false);
  }, [character.portraitPath]);

  React.useEffect(() => {
    const t1 = setTimeout(() => setStep(1), 650);
    const t2 = setTimeout(() => setStep(2), 1450);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  const isSnow = expedition.id === "everest" || expedition.id === "arctic";
  const isDeep = expedition.id === "deep";

  return (
    <div className="relative min-h-[calc(100vh-57px)] overflow-hidden bg-[#05080D] flex items-center">
      {/* Full-Screen Cinematic HD Backdrop with Ken Burns Camera Pan */}
      <div className="absolute inset-0 overflow-hidden">
        {!imgFailed ? (
          <img
            src={resolveAssetUrl(expedition.imagePath)}
            alt={expedition.title}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover animate-ken-burns opacity-70"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-slate-900 to-[#05080D]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#05080D] via-[#05080D]/55 to-[#05080D]/70" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#05080D]/90 via-[#05080D]/55 to-transparent" />
      </div>

      {/* Atmospheric Particles Layer */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {isSnow &&
          Array.from({ length: 18 }).map((_, i) => (
            <span
              key={i}
              className="animate-weather-snow absolute rounded-full bg-white/60"
              style={{
                width: `${(i % 3) + 2}px`,
                height: `${(i % 3) + 2}px`,
                left: `${(i * 6.3) % 100}%`,
                top: `-${(i * 7) % 30}%`,
                animationDelay: `${(i * 0.45) % 5}s`,
                animationDuration: `${4.5 + (i % 3)}s`,
              }}
            />
          ))}
        {isDeep &&
          Array.from({ length: 14 }).map((_, i) => (
            <span
              key={i}
              className="animate-bubble-rise absolute rounded-full border border-cyan-200/50 bg-cyan-300/20"
              style={{
                width: `${(i % 4) + 4}px`,
                height: `${(i % 4) + 4}px`,
                left: `${(i * 7.4) % 100}%`,
                bottom: `-10%`,
                animationDelay: `${(i * 0.6) % 5}s`,
                animationDuration: `${5 + (i % 3)}s`,
              }}
            />
          ))}
      </div>

      {/* Cinematic Story Briefing Container */}
      <div className="relative z-10 mx-auto max-w-[1200px] w-full px-4 py-12 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12 items-end">
          {/* Left Cinematic Story Text */}
          <div
            className={`lg:col-span-7 transition-all duration-700 ${
              step >= 0 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-cyan-400 mb-3">
              <MapPin className="h-3.5 w-3.5" />
              <span>Expedition Departure · {expedition.scenarios.length} Stages</span>
            </div>

            <h1 className="font-display text-5xl sm:text-7xl font-bold tracking-tight text-white leading-[0.95]">
              {expedition.title}
            </h1>
            <p className="mt-3 text-lg font-mono text-amber-300/95">
              {expedition.subtitle}
            </p>

            <p
              className={`mt-5 max-w-2xl text-base sm:text-lg text-slate-200 leading-relaxed transition-opacity duration-700 ${
                step >= 1 ? "opacity-100" : "opacity-0"
              }`}
            >
              {expedition.summary}
            </p>

            {/* Starting Conditions Strip */}
            <div
              className={`mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 transition-opacity duration-700 ${
                step >= 1 ? "opacity-100" : "opacity-0"
              }`}
            >
              <div className="rounded-lg border border-white/15 bg-[#070A0F]/80 backdrop-blur-md p-3">
                <div className="text-[11px] font-mono text-slate-400">Outside Temp</div>
                <div className="mt-0.5 font-mono text-lg font-bold text-white tabular-nums">
                  {expedition.initialEnvironment.ambientTempC} C
                </div>
              </div>
              <div className="rounded-lg border border-white/15 bg-[#070A0F]/80 backdrop-blur-md p-3">
                <div className="text-[11px] font-mono text-slate-400">Blood Oxygen</div>
                <div className="mt-0.5 font-mono text-lg font-bold text-cyan-300 tabular-nums">
                  {expedition.initialVitals.spo2.toFixed(0)}%
                </div>
              </div>
              <div className="rounded-lg border border-white/15 bg-[#070A0F]/80 backdrop-blur-md p-3">
                <div className="text-[11px] font-mono text-slate-400">Starting Supplies</div>
                <div className="mt-0.5 font-mono text-lg font-bold text-emerald-300 tabular-nums">
                  {expedition.initialInventory.reduce((s, i) => s + i.quantity, 0)} Items
                </div>
              </div>
              <div className="rounded-lg border border-white/15 bg-[#070A0F]/80 backdrop-blur-md p-3">
                <div className="text-[11px] font-mono text-slate-400">Difficulty</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-amber-300 truncate">
                  {DIFFICULTY_CONFIG[difficulty].label}
                </div>
              </div>
            </div>

            <div
              className={`mt-7 flex flex-wrap items-center gap-4 transition-all duration-700 ${
                step >= 2 ? "opacity-100 translate-y-0" : "opacity-60 translate-y-2"
              }`}
            >
              <button
                type="button"
                onClick={onDepart}
                className="inline-flex items-center gap-2.5 rounded-lg bg-cyan-500 px-6 py-3.5 text-sm font-bold text-slate-950 hover:bg-cyan-400 transition-colors shadow-lg shadow-cyan-500/20"
              >
                <span>Begin Journey as {character.name.split(" ")[0]}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-[#070A0F]/70 px-4 py-3.5 text-sm font-medium text-slate-200 hover:bg-white/10 transition-colors"
              >
                <Compass className="h-4 w-4" />
                <span>Change Setup</span>
              </button>
            </div>
          </div>

          {/* Right Explorer Dossier Card with HD Character Portrait */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-white/15 bg-[#0A0F18]/88 backdrop-blur-md p-5 space-y-4">
              <div className="flex items-center gap-4">
                {!portraitFailed ? (
                  <img
                    src={resolveAssetUrl(character.portraitPath)}
                    alt={character.name}
                    referrerPolicy="no-referrer"
                    onError={() => setPortraitFailed(true)}
                    className="h-24 w-24 rounded-xl object-cover border border-white/20 shrink-0"
                  />
                ) : (
                  <div
                    className="h-24 w-24 rounded-xl border border-white/20 shrink-0 flex items-center justify-center font-display text-3xl font-bold text-white"
                    style={{ backgroundColor: character.suitColor }}
                  >
                    {character.name[0]}
                  </div>
                )}
                <div>
                  <div className="text-xs font-mono text-cyan-400 uppercase">
                    Active Survivor · {playerName}
                  </div>
                  <h2 className="font-display text-3xl font-bold text-white leading-tight">
                    {character.name}
                  </h2>
                  <div className="text-xs text-slate-300">{character.role}</div>
                  <div className="mt-1.5 text-xs font-mono text-emerald-400">
                    {character.perkLabel}
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed border-t border-white/10 pt-3">
                {character.bio}
              </p>

              <div className="rounded-lg border border-white/10 bg-[#070A0F]/80 p-3 space-y-1.5 text-xs text-slate-300">
                <div className="flex items-center gap-1.5 text-amber-300 font-semibold">
                  <Clock className="h-3.5 w-3.5" />
                  <span>How This Journey Works</span>
                </div>
                <p className="text-slate-400 leading-relaxed">
                  Every choice moves {character.name.split(" ")[0]} along the route, advances the clock, drains or restores your supplies, and triggers mid-trail body questions. Keep your Condition above critical thresholds to survive!
                </p>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                <ShieldAlert className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                <span>Educational survival simulation · Not medical advice</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
