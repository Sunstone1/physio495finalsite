import React from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  Compass,
  HelpCircle,
  Package,
  Search,
  Sparkles,
  Stethoscope,
  X,
  XCircle,
} from "lucide-react";
import type {
  DecisionLogEntry,
  DecisionOption,
  EnvironmentalState,
  Expedition,
  InventoryItem,
  PlayableCharacter,
  Scenario,
  VitalSigns,
} from "../types/game";
import { computeOverallConditionPct, getStageSceneImage } from "../utils/sceneMedia";

interface SurvivalDecisionModalProps {
  isOpen: boolean;
  onClose: () => void;
  character: PlayableCharacter;
  expedition: Expedition;
  scenario: Scenario;
  stageIndex: number;
  totalStages: number;
  vitals: VitalSigns;
  environment: EnvironmentalState;
  inventory: InventoryItem[];
  pendingOutcome: DecisionLogEntry | null;
  isTraveling: boolean;
  lastTravelHours: number;
  quizSelectedIndex: number | null;
  lastUsedItemMessage: string | null;
  trailFindMessage: string | null;
  scavengedThisStage: boolean;
  onUseInventoryItem: (itemId: string) => void;
  onScavengeSupply: () => void;
  onSelectOption: (option: DecisionOption) => void;
  onSkipTravel: () => void;
  onAnswerQuestQuiz: (selectedIndex: number) => void;
  onAdvanceStage: () => void;
  onOpenAtlas: () => void;
}

export const SurvivalDecisionModal: React.FC<SurvivalDecisionModalProps> = ({
  isOpen,
  onClose,
  character,
  expedition,
  scenario,
  stageIndex,
  totalStages,
  vitals,
  environment,
  inventory,
  pendingOutcome,
  isTraveling,
  lastTravelHours,
  quizSelectedIndex,
  lastUsedItemMessage,
  trailFindMessage,
  scavengedThisStage,
  onUseInventoryItem,
  onScavengeSupply,
  onSelectOption,
  onSkipTravel,
  onAnswerQuestQuiz,
  onAdvanceStage,
  onOpenAtlas,
}) => {
  React.useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const firstName = character.name.split(" ")[0];
  const conditionPct = computeOverallConditionPct(vitals);
  const stageScene = getStageSceneImage(expedition.id, stageIndex);
  const quiz = scenario.questQuestion;
  const quizAnswered = quizSelectedIndex !== null;
  const quizCorrect = quizAnswered && quizSelectedIndex === quiz.correctIndex;

  const hasEmptyItem = inventory.some((i) => i.quantity <= 0);
  const hasAnyMissingSupply = inventory.some((i) => i.quantity < i.maxQuantity);

  const conditionedNotes = (scenario.vitalConditionedNotes || []).filter((note) =>
    note.condition(vitals, environment)
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Stage ${stageIndex + 1} Survival Choices`}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/70 backdrop-blur-sm"
    >
      <div className="relative flex flex-col w-full max-w-3xl max-h-[90vh] overflow-hidden rounded-2xl border border-white/15 bg-[#0A101A]/98 shadow-2xl">
        {/* Visual HD Header Strip inside Popup */}
        <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#070B12] px-5 py-3.5 shrink-0 overflow-hidden">
          <img
            src={stageScene}
            alt=""
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070B12]/95 via-[#070B12]/80 to-[#070B12]/90" />

          <div className="relative z-10 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-cyan-400">
              <span className="font-semibold">{expedition.title}</span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span className="tabular-nums">
                Stage {stageIndex + 1} of {totalStages}
              </span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span className="text-slate-300 truncate">{scenario.locationLabel}</span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-4 text-[11px] font-mono tabular-nums text-slate-300">
              <span
                className={
                  conditionPct < 45
                    ? "text-rose-400 font-semibold"
                    : conditionPct < 72
                    ? "text-amber-300 font-semibold"
                    : "text-emerald-400 font-semibold"
                }
              >
                Condition {conditionPct}%
              </span>
              <span>Oxygen {vitals.spo2.toFixed(0)}%</span>
              <span>Body Temp {vitals.coreTemp.toFixed(1)} C</span>
              <span>Water {Math.round(vitals.hydration)}%</span>
              <span>Energy {Math.round(vitals.glycogen)}%</span>
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenAtlas}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/35 bg-cyan-500/12 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 transition-colors"
            >
              <Bot className="h-3.5 w-3.5 text-cyan-400" />
              <span>Ask ATLAS</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Minimize popup to inspect monitors"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
            >
              <X className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">View Monitors</span>
            </button>
          </div>
        </div>

        {/* Scrollable Popup Body */}
        <div className="overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* Trail Supply Discovery Alert */}
          {trailFindMessage && (
            <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/12 px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-emerald-100">
              <Sparkles className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-emerald-300">Supply Found On The Way: </span>
                <span>{trailFindMessage}</span>
              </div>
            </div>
          )}

          {/* PHASE 1: Choices & Supplies */}
          {!pendingOutcome && (
            <>
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-white">
                  {scenario.title}
                </h2>
                {scenario.emergencyAlert && (
                  <div
                    role="alert"
                    className="mt-3 rounded-lg border border-amber-400/35 bg-amber-500/10 p-3 flex items-start gap-2.5 text-xs sm:text-sm text-amber-100"
                  >
                    <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>{scenario.emergencyAlert}</span>
                  </div>
                )}
                <p className="mt-3 text-sm sm:text-base text-slate-200 leading-relaxed">
                  {scenario.narrative}
                </p>

                {conditionedNotes.length > 0 && (
                  <div className="mt-3 space-y-1 border-t border-white/10 pt-2.5">
                    {conditionedNotes.map((n, i) => (
                      <p key={i} className="text-xs font-mono text-rose-300">
                        How {firstName} Feels: {n.message}
                      </p>
                    ))}
                  </div>
                )}
              </div>

              {/* Compact Quick-Use Supplies + Search Trail Button */}
              <div className="rounded-xl border border-white/10 bg-[#070B12] p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                    <Package className="h-4 w-4 text-cyan-400" />
                    <span>{firstName}&apos;s Supply Pack</span>
                  </div>

                  {hasAnyMissingSupply && (
                    <button
                      type="button"
                      disabled={scavengedThisStage}
                      onClick={onScavengeSupply}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        scavengedThisStage
                          ? "border border-white/10 bg-white/5 text-slate-500 cursor-not-allowed"
                          : hasEmptyItem
                          ? "border border-emerald-400/50 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25"
                          : "border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
                      }`}
                    >
                      <Search className="h-3.5 w-3.5" />
                      <span>
                        {scavengedThisStage
                          ? "Area Already Searched"
                          : hasEmptyItem
                          ? "Out of Supplies? Search Trail (+1)"
                          : "Search Trail for Supplies"}
                      </span>
                    </button>
                  )}
                </div>

                {lastUsedItemMessage && (
                  <div className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
                    {lastUsedItemMessage}
                  </div>
                )}

                <div className="grid gap-2.5 sm:grid-cols-2">
                  {inventory.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#0B111C] px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-white truncate">
                            {item.name}
                          </span>
                          <span
                            className={`font-mono text-[11px] tabular-nums shrink-0 ${
                              item.quantity <= 0 ? "text-rose-400 font-semibold" : "text-cyan-400"
                            }`}
                          >
                            x{item.quantity}
                          </span>
                        </div>
                        <p className="text-[11px] font-mono text-emerald-400/90 truncate">
                          {item.physiologicalAction}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={item.quantity <= 0}
                        onClick={() => onUseInventoryItem(item.id)}
                        className="shrink-0 rounded-md border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-cyan-500 hover:text-slate-950 hover:border-cyan-500 disabled:opacity-35 disabled:pointer-events-none transition-colors"
                      >
                        {item.quantity > 0 ? "Use" : "Empty"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Survival Decision Choices */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl font-bold tracking-wide text-white">
                    Choose Your Survival Action
                  </h3>
                  <span className="text-xs font-mono text-slate-400">
                    Click an option to continue
                  </span>
                </div>

                <div className="space-y-2.5">
                  {scenario.options.map((opt, idx) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSelectOption(opt)}
                      className="group w-full text-left rounded-xl border border-white/15 bg-[#0F1726] p-4 hover:border-cyan-400/70 hover:bg-[#142034] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="text-[11px] font-mono text-cyan-400 mb-0.5">
                            Choice {idx + 1} · {opt.intervention.durationHours}h on trail
                          </div>
                          <div className="text-sm sm:text-base font-semibold text-white group-hover:text-cyan-200 transition-colors">
                            {opt.label}
                          </div>
                          <div className="mt-1 text-xs text-slate-400">
                            {opt.subtitle}
                          </div>
                        </div>
                        <ArrowRight className="h-5 w-5 text-slate-500 group-hover:text-cyan-400 shrink-0 mt-1 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* PHASE 2: Journey Travel Transition */}
          {pendingOutcome && isTraveling && (
            <div className="space-y-4 py-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-cyan-300 font-semibold text-sm">
                  <Compass className="h-4 w-4 animate-spin" />
                  <span>
                    {firstName} Is Moving Along The Route · +{lastTravelHours}h Elapsed
                  </span>
                </div>
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  Outside {environment.ambientTempC.toFixed(0)} C · Condition {conditionPct}%
                </span>
              </div>

              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                Carrying out: <strong className="text-white">{pendingOutcome.choiceLabel}</strong>. Your heart, lungs, and body temperature are adjusting to the trail conditions.
              </p>

              <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-3/4 bg-cyan-400 rounded-full transition-all duration-700" />
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onSkipTravel}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition-colors"
                >
                  <span>Continue Now</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* PHASE 3: Mid-Quest Body Check Question */}
          {pendingOutcome && !isTraveling && !quizAnswered && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div className="flex items-center gap-2 text-amber-300 font-semibold text-sm">
                  <HelpCircle className="h-4 w-4" />
                  <span>Mid-Quest Body Check Question</span>
                </div>
                <span className="text-xs font-mono text-slate-400">
                  Answer to earn a Body Bonus!
                </span>
              </div>

              <p className="text-xs text-slate-300">
                As {firstName} carries out:{" "}
                <strong className="text-white">{pendingOutcome.choiceLabel}</strong>
              </p>

              <h3 className="text-lg font-semibold text-white leading-snug">
                {quiz.prompt}
              </h3>

              <div className="space-y-2.5">
                {quiz.options.map((ans, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onAnswerQuestQuiz(idx)}
                    className="w-full text-left rounded-lg border border-white/15 bg-[#070B12] px-4 py-3 text-sm text-slate-200 hover:border-amber-400/70 hover:bg-amber-500/10 transition-colors"
                  >
                    {ans}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* PHASE 4: Quiz Feedback + Inside Your Body Debrief */}
          {pendingOutcome && !isTraveling && quizAnswered && (
            <div className="space-y-4">
              <div
                className={`rounded-lg border p-4 ${
                  quizCorrect
                    ? "border-emerald-400/40 bg-emerald-500/10"
                    : "border-amber-400/35 bg-amber-500/10"
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-white mb-1">
                  {quizCorrect ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      <span>Correct! {quiz.bonusLabel}</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 text-amber-400" />
                      <span>Good Try — Here Is How It Works</span>
                    </>
                  )}
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {quiz.explanation}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                <div className="flex items-center gap-2 text-cyan-300 font-semibold text-sm">
                  <Stethoscope className="h-4 w-4" />
                  <span>What Happened Inside {firstName}&apos;s Body</span>
                </div>
                <span
                  className={`text-xs font-mono font-semibold ${
                    pendingOutcome.knowledgeQuality === "optimal"
                      ? "text-emerald-400"
                      : pendingOutcome.knowledgeQuality === "mixed"
                      ? "text-amber-400"
                      : "text-rose-400"
                  }`}
                >
                  {pendingOutcome.knowledgeQuality === "optimal"
                    ? "● Smart Body Choice"
                    : pendingOutcome.knowledgeQuality === "mixed"
                    ? "▲ Mixed Trade-Off"
                    : "✖ Heavy Body Strain"}
                </span>
              </div>

              <div>
                <p className="text-sm text-slate-200 leading-relaxed">
                  {
                    scenario.options.find((o) => o.id === pendingOutcome.choiceId)
                      ?.outcomeNarrative
                  }
                </p>
              </div>

              <div className="rounded-lg border border-white/10 bg-[#070B12] p-4 space-y-2">
                <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
                  Body Lesson: {pendingOutcome.conceptTitle}
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {pendingOutcome.insideBodyExplanation}
                </p>
                <div className="pt-2 border-t border-white/10">
                  <div className="text-[11px] font-mono text-slate-400 mb-1">
                    Chain Reaction Inside Your Body:
                  </div>
                  <ul className="space-y-1 text-xs font-mono text-slate-200">
                    {pendingOutcome.causalChain.map((step, i) => (
                      <li key={i}>• {step}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
                  <span className="text-slate-300">
                    Survival: +{pendingOutcome.survivalScoreDelta} pts
                  </span>
                  <span className="text-emerald-400">
                    Body Knowledge: +{pendingOutcome.physiologyScoreDelta + (quizCorrect ? 40 : 0)} pts
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onAdvanceStage}
                  className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors"
                >
                  <span>
                    {stageIndex + 1 >= totalStages
                      ? "See Final Report"
                      : "Next Stage"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
