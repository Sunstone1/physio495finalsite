import React from "react";
import { ArrowRight, CheckCircle2, Compass, ShieldAlert, User } from "lucide-react";
import type {
  CharacterId,
  DifficultyId,
  Expedition,
  ExpeditionId,
  PlayableCharacter,
} from "../types/game";
import { DIFFICULTY_CONFIG } from "../engine/physiology";
import { resolveAssetUrl } from "../utils/sceneMedia";

interface IntroSetupViewProps {
  playerName: string;
  onPlayerNameChange: (name: string) => void;
  selectedCharacterId: CharacterId;
  onCharacterChange: (id: CharacterId) => void;
  characters: PlayableCharacter[];
  difficulty: DifficultyId;
  onDifficultyChange: (diff: DifficultyId) => void;
  expeditions: Expedition[];
  survivedExpeditions: ExpeditionId[];
  bestScores: Partial<Record<ExpeditionId, number>>;
  onStartExpedition: (expeditionId: ExpeditionId) => void;
  onOpenLibrary: () => void;
}

export const IntroSetupView: React.FC<IntroSetupViewProps> = ({
  playerName,
  onPlayerNameChange,
  selectedCharacterId,
  onCharacterChange,
  characters,
  difficulty,
  onDifficultyChange,
  expeditions,
  survivedExpeditions,
  bestScores,
  onStartExpedition,
  onOpenLibrary,
}) => {
  const [featuredId, setFeaturedId] = React.useState<ExpeditionId>("everest");
  const featured = expeditions.find((e) => e.id === featuredId) || expeditions[0];
  const [failedImages, setFailedImages] = React.useState<Record<string, boolean>>({});

  const markImageFailed = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <div className="min-h-[calc(100vh-57px)] bg-[#070A0F]">
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0">
          {!failedImages[featured.id] ? (
            <img
              src={resolveAssetUrl(featured.imagePath)}
              alt={featured.title}
              referrerPolicy="no-referrer"
              onError={() => markImageFailed(featured.id)}
              className="h-full w-full object-cover opacity-35 transition-opacity duration-500"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-slate-900 via-[#0B1220] to-slate-950" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#070A0F] via-[#070A0F]/88 to-[#070A0F]/65" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070A0F] via-transparent to-[#070A0F]/70" />
        </div>

        <div className="relative mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:py-14">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch">
            {/* Left Editorial Title + Tagline */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-mono tracking-wider text-cyan-400 uppercase mb-3">
                Body Survival Quest Game · {survivedExpeditions.length}/5 Quests Cleared
              </p>
              <h1
                className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[0.95]"
                style={{ textWrap: "balance" }}
              >
                HUMAN LIMIT
              </h1>
              <p className="mt-4 max-w-2xl text-lg sm:text-xl text-slate-200 font-normal leading-relaxed">
                Nature sets the challenge. Your physiology determines whether you survive.
              </p>
              <p className="mt-3 max-w-xl text-sm text-slate-300 leading-relaxed">
                Pick an explorer, guide them through five extreme quests, manage their water, oxygen, energy, and body heat—and answer quick body-science questions along the trail to earn bonuses!
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onStartExpedition(featured.id)}
                  className="inline-flex items-center gap-2.5 rounded-lg bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                >
                  <span>Play {featured.title}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onOpenLibrary}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-sm font-medium text-slate-200 hover:bg-white/10 transition-colors"
                >
                  <Compass className="h-4 w-4 text-cyan-400" />
                  <span>Body Science Guide</span>
                </button>
              </div>
            </div>

            {/* Right Configuration & Character Selection Panel */}
            <div className="lg:col-span-6 flex flex-col justify-between rounded-xl border border-white/12 bg-[#0D131F]/88 backdrop-blur-md p-6 space-y-5">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-wide text-white">
                  Choose Your Explorer & Difficulty
                </h2>

                {/* Player Name + Difficulty Row */}
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="explorer-name"
                      className="block text-xs font-medium text-slate-300 mb-1.5"
                    >
                      Your Name
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        id="explorer-name"
                        type="text"
                        maxLength={32}
                        value={playerName}
                        onChange={(e) => onPlayerNameChange(e.target.value)}
                        placeholder="Enter your name..."
                        className="w-full rounded-lg border border-white/15 bg-[#070A0F] py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-slate-300 mb-1.5">
                      Difficulty
                    </span>
                    <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#070A0F] p-1 border border-white/10">
                      {(["explorer", "expedition", "physiologist"] as DifficultyId[]).map(
                        (diff) => {
                          const active = difficulty === diff;
                          const shortLabel =
                            diff === "explorer"
                              ? "Easy"
                              : diff === "expedition"
                              ? "Realistic"
                              : "Hard";
                          return (
                            <button
                              key={diff}
                              type="button"
                              onClick={() => onDifficultyChange(diff)}
                              className={`rounded-md py-1.5 px-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                                active
                                  ? "bg-cyan-500 text-slate-950"
                                  : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                              }`}
                            >
                              {shortLabel}
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>
                </div>
                <p className="mt-2 text-xs text-slate-400">
                  {DIFFICULTY_CONFIG[difficulty].description}
                </p>

                {/* Playable Character Picker */}
                <div className="mt-4">
                  <span className="block text-xs font-medium text-slate-300 mb-2">
                    Select Playable Character (They Travel Through the Quest!)
                  </span>
                  <div className="grid gap-2.5 sm:grid-cols-3">
                    {characters.map((ch) => {
                      const active = selectedCharacterId === ch.id;
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => onCharacterChange(ch.id)}
                          className={`text-left rounded-lg border p-3 transition-all ${
                            active
                              ? "border-cyan-400 bg-cyan-500/12"
                              : "border-white/10 bg-[#070A0F]/80 hover:border-white/25"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 mb-1.5">
                            {!failedImages[`char-${ch.id}`] ? (
                              <img
                                src={resolveAssetUrl(ch.portraitPath)}
                                alt={ch.name}
                                referrerPolicy="no-referrer"
                                onError={() => markImageFailed(`char-${ch.id}`)}
                                className="h-11 w-11 shrink-0 rounded-lg object-cover border border-white/15 bg-slate-900"
                              />
                            ) : (
                              <div
                                className="h-11 w-11 shrink-0 rounded-lg border border-white/15 flex items-center justify-center font-display text-lg font-bold text-white"
                                style={{ backgroundColor: ch.suitColor }}
                              >
                                {ch.name[0]}
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-white truncate">
                                {ch.name}
                              </div>
                              <div className="text-[11px] text-slate-400 truncate">
                                {ch.role}
                              </div>
                            </div>
                          </div>
                          <p className="text-[11px] text-emerald-300 font-mono leading-snug">
                            {ch.perkLabel}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-start gap-2.5 text-xs text-slate-400">
                <ShieldAlert className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  Educational simulation game—made for learning how the human body works, not real medical or survival advice.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Five Playable Expeditions Grid */}
      <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-wide text-white">
              Choose Your Quest
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Each quest puts your explorer through 5–6 live stages with trail choices and mid-quest body science questions.
            </p>
          </div>
          <div className="text-xs font-mono text-slate-400 tabular-nums">
            5 Extreme Quests · 26 Trail Stages & Questions
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {expeditions.map((exp) => {
            const isSurvived = survivedExpeditions.includes(exp.id);
            const best = bestScores[exp.id];
            const isSelected = featuredId === exp.id;

            return (
              <article
                key={exp.id}
                onMouseEnter={() => setFeaturedId(exp.id)}
                className={`group flex flex-col overflow-hidden rounded-xl border transition-colors bg-[#0D131F]/80 ${
                  isSelected
                    ? "border-cyan-400/50"
                    : "border-white/10 hover:border-white/25"
                }`}
              >
                <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
                  {!failedImages[exp.id] ? (
                    <img
                      src={resolveAssetUrl(exp.imagePath)}
                      alt={exp.title}
                      referrerPolicy="no-referrer"
                      onError={() => markImageFailed(exp.id)}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950 text-slate-400 text-sm font-mono">
                      {exp.title}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D131F] via-[#0D131F]/30 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-xs font-mono text-slate-200">
                    <span>{exp.scenarios.length} Quest Stages</span>
                    {isSurvived && (
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Cleared
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="font-display text-2xl font-bold tracking-wide text-white">
                      {exp.title}
                    </h3>
                    <p className="mt-1 text-xs font-mono text-cyan-400/90">
                      {exp.subtitle}
                    </p>
                    <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                      {exp.summary}
                    </p>

                    <div className="mt-4 pt-3 border-t border-white/10 text-xs text-slate-400">
                      <span className="text-slate-500">Body Systems: </span>
                      {exp.primarySystems.join(" · ")}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 pt-3 border-t border-white/10">
                    <div className="text-xs font-mono text-slate-400 tabular-nums">
                      {best !== undefined ? `Best: ${best} pts` : "Not attempted"}
                    </div>
                    <button
                      type="button"
                      onClick={() => onStartExpedition(exp.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-500 hover:text-slate-950 transition-colors whitespace-nowrap"
                    >
                      <span>Start Quest</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
