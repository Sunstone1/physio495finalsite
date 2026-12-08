import React from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  Compass,
  HelpCircle,
  ListChecks,
  Package,
  RotateCcw,
  Search,
  Sparkles,
  Stethoscope,
  XCircle,
} from "lucide-react";
import type {
  DecisionLogEntry,
  DecisionOption,
  DifficultyId,
  EnvironmentalState,
  Expedition,
  InventoryItem,
  PlayableCharacter,
  Scenario,
  VitalSigns,
} from "../types/game";
import { DIFFICULTY_CONFIG } from "../engine/physiology";
import {
  computeOverallConditionPct,
  getStageSceneImage,
} from "../utils/sceneMedia";
import { PhysiologyDashboard } from "./PhysiologyDashboard";
import { AtlasPanel } from "./AtlasPanel";
import { QuestStageCanvas } from "./QuestStageCanvas";
import { SurvivalDecisionModal } from "./SurvivalDecisionModal";

interface GameplayViewProps {
  playerName: string;
  character: PlayableCharacter;
  difficulty: DifficultyId;
  expedition: Expedition;
  currentScenario: Scenario;
  stageIndex: number;
  totalStages: number;
  vitals: VitalSigns;
  previousVitals?: VitalSigns;
  environment: EnvironmentalState;
  inventory: InventoryItem[];
  survivalScore: number;
  physiologyScore: number;
  elapsedHours: number;
  isTraveling: boolean;
  lastTravelHours: number;
  pendingOutcome: DecisionLogEntry | null;
  quizSelectedIndex: number | null;
  lastUsedItemMessage: string | null;
  trailFindMessage: string | null;
  scavengedThisStage: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onSkipTravel: () => void;
  onUseInventoryItem: (itemId: string) => void;
  onScavengeSupply: () => void;
  onSelectOption: (option: DecisionOption) => void;
  onAnswerQuestQuiz: (selectedIndex: number) => void;
  onAdvanceStage: () => void;
  onRestart: () => void;
}

export const GameplayView: React.FC<GameplayViewProps> = ({
  playerName,
  character,
  difficulty,
  expedition,
  currentScenario,
  stageIndex,
  totalStages,
  vitals,
  previousVitals,
  environment,
  inventory,
  survivalScore,
  physiologyScore,
  elapsedHours,
  isTraveling,
  lastTravelHours,
  pendingOutcome,
  quizSelectedIndex,
  lastUsedItemMessage,
  trailFindMessage,
  scavengedThisStage,
  soundEnabled,
  onToggleSound,
  onSkipTravel,
  onUseInventoryItem,
  onScavengeSupply,
  onSelectOption,
  onAnswerQuestQuiz,
  onAdvanceStage,
  onRestart,
}) => {
  const [atlasOpen, setAtlasOpen] = React.useState(false);
  const [choicesModalOpen, setChoicesModalOpen] = React.useState(false);
  const [imgFailed, setImgFailed] = React.useState(false);

  React.useEffect(() => {
    setChoicesModalOpen(false);
  }, [stageIndex]);

  const stageBgImage = getStageSceneImage(
    expedition.id,
    pendingOutcome ? Math.min(totalStages - 1, stageIndex + 1) : stageIndex
  );

  React.useEffect(() => {
    setImgFailed(false);
  }, [stageBgImage]);

  const hasEmptyItem = inventory.some((i) => i.quantity <= 0);
  const hasAnyMissingSupply = inventory.some((i) => i.quantity < i.maxQuantity);

  const conditionedNotes = (currentScenario.vitalConditionedNotes || []).filter((note) =>
    note.condition(vitals, environment)
  );

  const progressPct = Math.round(
    ((stageIndex + (pendingOutcome ? 1 : 0)) / totalStages) * 100
  );

  const conditionPct = computeOverallConditionPct(vitals);
  const quiz = currentScenario.questQuestion;
  const quizAnswered = quizSelectedIndex !== null;
  const quizCorrect = quizAnswered && quizSelectedIndex === quiz.correctIndex;

  return (
    <div className="relative min-h-[calc(100vh-57px)] bg-[#070A0F]">
      {/* Environmental Atmospheric Backdrop */}
      <div className="fixed inset-0 top-[57px] pointer-events-none z-0">
        {!imgFailed ? (
          <img
            src={stageBgImage}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover opacity-20 transition-opacity duration-700"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-slate-900 to-[#070A0F]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#070A0F]/85 via-[#070A0F]/88 to-[#070A0F]" />
      </div>

      {/* Main Mission Workspace */}
      <div className="relative z-10 mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
        {/* Top Mission Status Strip */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/12 bg-[#0B101A]/90 backdrop-blur-md px-5 py-3.5">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-400">
              <span className="text-cyan-400 font-semibold">{expedition.title}</span>
              <span aria-hidden="true">·</span>
              <span>{playerName}</span>
              <span aria-hidden="true">·</span>
              <span>{DIFFICULTY_CONFIG[difficulty].label}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                Stage {stageIndex + 1} of {totalStages}
              </span>
            </div>
            <div className="mt-2 h-1.5 w-56 sm:w-72 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full bg-cyan-400 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <div className="flex items-center gap-5 text-xs font-mono tabular-nums">
              <div>
                <span className="text-slate-400">Condition </span>
                <span
                  className={`font-semibold ${
                    conditionPct < 45
                      ? "text-rose-400"
                      : conditionPct < 72
                      ? "text-amber-300"
                      : "text-emerald-400"
                  }`}
                >
                  {conditionPct}%
                </span>
              </div>
              <div>
                <span className="text-slate-400">Survival </span>
                <span className="text-white font-semibold">{survivalScore}</span>
              </div>
              <div>
                <span className="text-slate-400">Body Knowledge </span>
                <span className="text-emerald-400 font-semibold">{physiologyScore}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setChoicesModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap"
              >
                <ListChecks className="h-4 w-4" />
                <span>
                  {pendingOutcome
                    ? "Open Stage Results"
                    : "Survival Choices"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setAtlasOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 transition-colors whitespace-nowrap"
              >
                <Bot className="h-4 w-4 text-cyan-400" />
                <span>Ask ATLAS</span>
              </button>

              <button
                type="button"
                onClick={onRestart}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Restart</span>
              </button>
            </div>
          </div>
        </div>

        {/* Asymmetric Split Console */}
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Left / Primary Stage */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-5">
            {/* Live Playable HD Character & Terrain Stage */}
            <QuestStageCanvas
              character={character}
              expedition={expedition}
              stageIndex={pendingOutcome ? Math.min(totalStages - 1, stageIndex + 1) : stageIndex}
              totalStages={totalStages}
              vitals={vitals}
              environment={environment}
              elapsedHours={elapsedHours}
              isMoving={isTraveling}
              controlsEnabled={!choicesModalOpen && !atlasOpen}
              hasSupplyCrate={hasAnyMissingSupply && !scavengedThisStage && !pendingOutcome}
              hasEmptySupply={hasEmptyItem}
              soundEnabled={soundEnabled}
              onToggleSound={onToggleSound}
              onCollectCrate={onScavengeSupply}
              onReachCheckpoint={() => setChoicesModalOpen(true)}
              onOpenOptions={() => setChoicesModalOpen(true)}
            />

            {trailFindMessage && (
              <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/12 px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-emerald-100">
                <Sparkles className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-emerald-300">Supply Found On The Way: </span>
                  <span>{trailFindMessage}</span>
                </div>
              </div>
            )}

            {/* Scenario Narrative Card */}
            <section className="rounded-xl border border-white/12 bg-[#0B101A]/90 backdrop-blur-md p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-cyan-400 mb-2">
                <span>{currentScenario.locationLabel}</span>
                <span className="text-slate-400">{currentScenario.telemetryTag}</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-wide text-white">
                {currentScenario.title}
              </h1>

              {currentScenario.emergencyAlert && (
                <div
                  role="alert"
                  className="mt-4 rounded-lg border border-amber-400/35 bg-amber-500/10 p-3.5 flex items-start gap-2.5 text-sm text-amber-100"
                >
                  <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{currentScenario.emergencyAlert}</span>
                </div>
              )}

              <p className="mt-4 text-base text-slate-200 leading-relaxed">
                {currentScenario.narrative}
              </p>

              {conditionedNotes.length > 0 && (
                <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
                  {conditionedNotes.map((n, i) => (
                    <p key={i} className="text-xs font-mono text-rose-300">
                      How {character.name.split(" ")[0]} Feels: {n.message}
                    </p>
                  ))}
                </div>
              )}
            </section>

            {/* Inventory Field Kit (Before making trail decision) */}
            {!pendingOutcome && (
              <section className="rounded-xl border border-white/12 bg-[#0B101A]/85 backdrop-blur-md p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Package className="h-4 w-4 text-cyan-400" />
                    <span>{character.name.split(" ")[0]}&apos;s Supply Pack</span>
                  </div>
                  {hasAnyMissingSupply ? (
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
                  ) : (
                    <span className="text-xs font-mono text-slate-400">
                      Use supplies anytime before choosing your action
                    </span>
                  )}
                </div>

                {trailFindMessage && (
                  <div className="mb-3 rounded-lg border border-emerald-400/40 bg-emerald-500/12 px-3.5 py-2.5 flex items-start gap-2 text-xs text-emerald-100">
                    <Sparkles className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{trailFindMessage}</span>
                  </div>
                )}

                {lastUsedItemMessage && (
                  <div className="mb-3 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
                    {lastUsedItemMessage}
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  {inventory.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between rounded-lg border border-white/10 bg-[#070A0F]/80 p-3.5"
                    >
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-sm font-semibold text-slate-100">
                            {item.name}
                          </span>
                          <span className="font-mono text-xs text-cyan-400 tabular-nums shrink-0">
                            x{item.quantity}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-400">{item.description}</p>
                        <p className="mt-1.5 text-[11px] font-mono text-emerald-400/90">
                          {item.physiologicalAction}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={item.quantity <= 0}
                        onClick={() => onUseInventoryItem(item.id)}
                        className="mt-3 w-full rounded-md border border-white/15 bg-white/5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-cyan-500 hover:text-slate-950 hover:border-cyan-500 disabled:opacity-35 disabled:pointer-events-none transition-colors"
                      >
                        {item.quantity > 0 ? "Use Supply" : "Empty"}
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Step 1: Choose Trail Action */}
            {!pendingOutcome && (
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl font-bold tracking-wide text-white">
                    What Should {character.name.split(" ")[0]} Do Next?
                  </h2>
                  <span className="text-xs font-mono text-slate-400">
                    Weigh the body trade-offs
                  </span>
                </div>

                <div className="space-y-3">
                  {currentScenario.options.map((opt, idx) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSelectOption(opt)}
                      className="group w-full text-left rounded-xl border border-white/12 bg-[#0D131F]/90 p-5 hover:border-cyan-400/60 hover:bg-[#11192A] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="text-xs font-mono text-cyan-400 mb-1">
                            Choice {idx + 1}
                          </div>
                          <div className="text-base font-semibold text-white group-hover:text-cyan-200 transition-colors">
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
              </section>
            )}

            {/* Step 1.5: Oregon Trail / Long Dark Journey Travel Beat */}
            {pendingOutcome && isTraveling && (
              <section
                aria-live="polite"
                className="rounded-xl border border-cyan-400/40 bg-[#0D1420]/95 p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-cyan-300 font-semibold text-sm">
                    <Compass className="h-4 w-4 animate-spin" />
                    <span>
                      {character.name.split(" ")[0]} Is On The Move · +{lastTravelHours}h Elapsed
                    </span>
                  </div>
                  <span className="text-xs font-mono text-slate-400 tabular-nums">
                    Outside {environment.ambientTempC.toFixed(0)} C · Condition {conditionPct}%
                  </span>
                </div>

                <p className="text-sm text-slate-200 leading-relaxed">
                  Carrying out: <strong className="text-white">{pendingOutcome.choiceLabel}</strong>. Watch the vitals monitor adjust as your body responds to the terrain and weather.
                </p>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-2/3 animate-pulse bg-cyan-400 rounded-full" />
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={onSkipTravel}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 transition-colors"
                  >
                    <span>Continue Now</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </section>
            )}

            {/* Step 2: Mid-Quest Body Check Question (Asked while character moves along the quest!) */}
            {pendingOutcome && !isTraveling && !quizAnswered && (
              <section
                aria-live="polite"
                className="rounded-xl border border-amber-400/40 bg-[#0D1420]/95 p-6 space-y-4"
              >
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
                  As {character.name.split(" ")[0]} carries out:{" "}
                  <strong className="text-white">{pendingOutcome.choiceLabel}</strong>
                </p>

                <h3 className="text-lg font-semibold text-white leading-snug">
                  {quiz.prompt}
                </h3>

                <div className="space-y-2.5 pt-1">
                  {quiz.options.map((ans, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => onAnswerQuestQuiz(idx)}
                      className="w-full text-left rounded-lg border border-white/15 bg-[#070A0F]/80 px-4 py-3 text-sm text-slate-200 hover:border-amber-400/70 hover:bg-amber-500/10 transition-colors"
                    >
                      {ans}
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Step 3: Combined Quiz Feedback + "Inside Your Body" Debrief */}
            {pendingOutcome && !isTraveling && quizAnswered && (
              <section
                aria-live="polite"
                className="rounded-xl border border-cyan-400/35 bg-[#0D1420]/95 p-6 space-y-5"
              >
                {/* Quiz Result Banner */}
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

                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2 text-cyan-300 font-semibold text-sm">
                    <Stethoscope className="h-4 w-4" />
                    <span>What Happened Inside {character.name.split(" ")[0]}&apos;s Body</span>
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
                  <h3 className="text-base font-semibold text-white">
                    Action: {pendingOutcome.choiceLabel}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-200 leading-relaxed">
                    {
                      currentScenario.options.find(
                        (o) => o.id === pendingOutcome.choiceId
                      )?.outcomeNarrative
                    }
                  </p>
                </div>

                <div className="rounded-lg border border-white/10 bg-[#070A0F]/80 p-4 space-y-2.5">
                  <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
                    Body Lesson: {pendingOutcome.conceptTitle}
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {pendingOutcome.insideBodyExplanation}
                  </p>
                  <div className="pt-2 border-t border-white/10">
                    <div className="text-[11px] font-mono text-slate-400 mb-1.5">
                      Chain Reaction Inside Your Body:
                    </div>
                    <ul className="space-y-1 text-xs font-mono text-slate-200">
                      {pendingOutcome.causalChain.map((step, i) => (
                        <li key={i}>• {step}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
                    <span className="text-slate-300">
                      Survival: +{pendingOutcome.survivalScoreDelta} pts
                    </span>
                    <span className="text-emerald-400">
                      Body Knowledge: +{pendingOutcome.physiologyScoreDelta + (quizCorrect ? 40 : 0)} pts
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setAtlasOpen(true)}
                      className="rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/10 transition-colors"
                    >
                      Ask ATLAS More
                    </button>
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
              </section>
            )}
          </div>

          {/* Right Column: Live Body Status Monitor */}
          <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-[76px]">
            <PhysiologyDashboard
              expeditionId={expedition.id}
              vitals={vitals}
              previousVitals={previousVitals}
              environment={environment}
            />
          </div>
        </div>
      </div>

      {/* Survival Decisions Popup Modal (Auto-opens on start & each stage) */}
      <SurvivalDecisionModal
        isOpen={choicesModalOpen}
        onClose={() => setChoicesModalOpen(false)}
        character={character}
        expedition={expedition}
        scenario={currentScenario}
        stageIndex={stageIndex}
        totalStages={totalStages}
        vitals={vitals}
        environment={environment}
        inventory={inventory}
        pendingOutcome={pendingOutcome}
        isTraveling={isTraveling}
        lastTravelHours={lastTravelHours}
        quizSelectedIndex={quizSelectedIndex}
        lastUsedItemMessage={lastUsedItemMessage}
        trailFindMessage={trailFindMessage}
        scavengedThisStage={scavengedThisStage}
        onUseInventoryItem={onUseInventoryItem}
        onScavengeSupply={onScavengeSupply}
        onSelectOption={onSelectOption}
        onSkipTravel={onSkipTravel}
        onAnswerQuestQuiz={onAnswerQuestQuiz}
        onAdvanceStage={onAdvanceStage}
        onOpenAtlas={() => {
          setChoicesModalOpen(false);
          setAtlasOpen(true);
        }}
      />

      {/* ATLAS AI Drawer */}
      <AtlasPanel
        isOpen={atlasOpen}
        onClose={() => setAtlasOpen(false)}
        expedition={expedition}
        scenario={currentScenario}
        vitals={vitals}
        environment={environment}
        inventory={inventory}
        lastOutcome={
          pendingOutcome
            ? {
                choiceLabel: pendingOutcome.choiceLabel,
                mechanismSummary: pendingOutcome.insideBodyExplanation,
              }
            : undefined
        }
      />
    </div>
  );
};
