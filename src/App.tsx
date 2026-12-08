import React from "react";
import { EXPEDITIONS } from "./data/expeditions";
import { CHARACTERS } from "./data/characters";
import {
  applyInventoryItem,
  applyPhysiologyStep,
  buildHistoryPoint,
  checkCollapseReason,
  clamp,
  evaluateExpeditionEnding,
  getVitalStatus,
} from "./engine/physiology";
import type {
  CharacterId,
  DecisionLogEntry,
  DecisionOption,
  DifficultyId,
  EndingSummary,
  EnvironmentalState,
  ExpeditionId,
  InventoryItem,
  PhysiologyHistoryPoint,
  VitalSigns,
} from "./types/game";
import {
  clearLeaderboard,
  loadBestScores,
  loadLeaderboard,
  loadPlayerName,
  loadSurvivedExpeditions,
  loadUnlockedAchievements,
  recordRunCompletion,
  savePlayerName,
} from "./utils/storage";
import { pickScavengedSupply } from "./utils/trailScavenge";
import { TopNav, type AppRoute } from "./components/TopNav";
import { IntroSetupView } from "./components/IntroSetupView";
import { CinematicJourneyIntro } from "./components/CinematicJourneyIntro";
import { GameplayView } from "./components/GameplayView";
import { ExpeditionReportView } from "./components/ExpeditionReportView";
import { PhysiologyLibraryView } from "./components/PhysiologyLibraryView";
import { LeaderboardView } from "./components/LeaderboardView";

interface ActiveMissionState {
  expeditionId: ExpeditionId;
  characterId: CharacterId;
  stageIndex: number;
  elapsedHours: number;
  lastTravelHours: number;
  vitals: VitalSigns;
  previousVitals?: VitalSigns;
  environment: EnvironmentalState;
  inventory: InventoryItem[];
  history: PhysiologyHistoryPoint[];
  decisionLog: DecisionLogEntry[];
  survivalScore: number;
  physiologyScore: number;
  pendingOutcome: DecisionLogEntry | null;
  quizSelectedIndex: number | null;
  itemsUsedThisStage: string[];
  lastUsedItemMessage: string | null;
  trailFindMessage: string | null;
  scavengedThisStage: boolean;
  collapseReason: string | null;
  retreatedSafely: boolean;
}

function playQuestTone(kind: "step" | "good" | "warn", enabled: boolean) {
  if (!enabled || typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    if (kind === "good") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.14);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.26);
    } else if (kind === "warn") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.18);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.23);
    } else {
      osc.type = "sine";
      osc.frequency.setValueAtTime(420, now);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.13);
    }
  } catch {
    // ignore audio autoplay restrictions
  }
}

export default function App() {
  const [route, setRoute] = React.useState<AppRoute>("expeditions");
  const [playerName, setPlayerName] = React.useState<string>(() => loadPlayerName());
  const [selectedCharacterId, setSelectedCharacterId] =
    React.useState<CharacterId>("maya");
  const [difficulty, setDifficulty] = React.useState<DifficultyId>("expedition");
  const [soundEnabled, setSoundEnabled] = React.useState<boolean>(true);

  const [leaderboard, setLeaderboard] = React.useState(() => loadLeaderboard());
  const [unlockedAchievements, setUnlockedAchievements] = React.useState(() =>
    loadUnlockedAchievements()
  );
  const [survivedExpeditions, setSurvivedExpeditions] = React.useState(() =>
    loadSurvivedExpeditions()
  );
  const [bestScores, setBestScores] = React.useState(() => loadBestScores());

  const [mission, setMission] = React.useState<ActiveMissionState | null>(null);
  const [reportSummary, setReportSummary] = React.useState<EndingSummary | null>(null);
  const [showCinematicIntro, setShowCinematicIntro] = React.useState<boolean>(false);
  const [isTraveling, setIsTraveling] = React.useState<boolean>(false);
  const travelTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTravelTimer = React.useCallback(() => {
    if (travelTimerRef.current) {
      clearTimeout(travelTimerRef.current);
      travelTimerRef.current = null;
    }
  }, []);

  React.useEffect(() => {
    return () => clearTravelTimer();
  }, [clearTravelTimer]);

  const handlePlayerNameChange = (name: string) => {
    setPlayerName(name);
    savePlayerName(name);
  };

  const startExpedition = (expeditionId: ExpeditionId) => {
    clearTravelTimer();
    setIsTraveling(false);
    const exp = EXPEDITIONS.find((e) => e.id === expeditionId) || EXPEDITIONS[0];
    const char =
      CHARACTERS.find((c) => c.id === selectedCharacterId) || CHARACTERS[0];
    const clonedInventory = exp.initialInventory.map((item) => ({ ...item }));

    // Apply character perks to starting vitals
    const initVitals: VitalSigns = {
      ...exp.initialVitals,
      hydration: clamp(
        exp.initialVitals.hydration + (char.startingBonuses.hydration || 0),
        45,
        100
      ),
      glycogen: clamp(
        exp.initialVitals.glycogen + (char.startingBonuses.glycogen || 0),
        0,
        100
      ),
      spo2: clamp(
        exp.initialVitals.spo2 + (char.startingBonuses.spo2 || 0),
        55,
        99.5
      ),
      fatigue: clamp(
        exp.initialVitals.fatigue + (char.startingBonuses.fatigue || 0),
        0,
        100
      ),
    };

    const initEnv: EnvironmentalState = {
      ...exp.initialEnvironment,
      acclimatizationPct:
        exp.initialEnvironment.acclimatizationPct !== undefined
          ? clamp(
              exp.initialEnvironment.acclimatizationPct +
                (char.startingBonuses.acclimatizationPct || 0),
              0,
              100
            )
          : undefined,
    };

    playQuestTone("step", soundEnabled);
    setMission({
      expeditionId: exp.id,
      characterId: char.id,
      stageIndex: 0,
      elapsedHours: 0,
      lastTravelHours: 0,
      vitals: initVitals,
      environment: initEnv,
      inventory: clonedInventory,
      history: [
        buildHistoryPoint(0, "Start", initVitals, initEnv, `${char.name} Begins`),
      ],
      decisionLog: [],
      survivalScore: 0,
      physiologyScore: 0,
      pendingOutcome: null,
      quizSelectedIndex: null,
      itemsUsedThisStage: [],
      lastUsedItemMessage: null,
      trailFindMessage: null,
      scavengedThisStage: false,
      collapseReason: null,
      retreatedSafely: false,
    });
    setReportSummary(null);
    setShowCinematicIntro(false);
    setRoute("playing");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleUseInventoryItem = (itemId: string) => {
    if (!mission || mission.pendingOutcome) return;
    const item = mission.inventory.find((i) => i.id === itemId);
    if (!item || item.quantity <= 0) return;

    const { nextVitals, nextEnv } = applyInventoryItem(
      mission.vitals,
      mission.environment,
      item
    );

    const updatedInventory = mission.inventory.map((i) =>
      i.id === itemId ? { ...i, quantity: i.quantity - 1 } : i
    );

    playQuestTone("good", soundEnabled);
    setMission({
      ...mission,
      previousVitals: mission.vitals,
      vitals: nextVitals,
      environment: nextEnv,
      inventory: updatedInventory,
      itemsUsedThisStage: [...mission.itemsUsedThisStage, item.name],
      lastUsedItemMessage: `${item.name} used: ${item.effect.explanation}`,
    });
  };

  const handleScavengeSupply = () => {
    if (!mission || mission.pendingOutcome || mission.scavengedThisStage) return;
    const result = pickScavengedSupply(
      mission.expeditionId,
      mission.inventory,
      mission.stageIndex,
      "active-search"
    );

    if (!result.foundItem) {
      setMission({
        ...mission,
        scavengedThisStage: true,
        trailFindMessage: result.discoveryMessage || "No extra supplies found nearby.",
      });
      return;
    }

    playQuestTone("good", soundEnabled);
    setMission({
      ...mission,
      elapsedHours: Math.round((mission.elapsedHours + 0.25) * 10) / 10,
      vitals: {
        ...mission.vitals,
        fatigue: clamp(mission.vitals.fatigue + 3, 0, 100),
      },
      inventory: result.updatedInventory,
      scavengedThisStage: true,
      trailFindMessage: result.discoveryMessage,
    });
  };

  const finalizeRun = (
    finalMission: ActiveMissionState,
    collapseReason: string | null,
    retreatedSafely: boolean
  ) => {
    const exp =
      EXPEDITIONS.find((e) => e.id === finalMission.expeditionId) || EXPEDITIONS[0];

    const baseSummary = evaluateExpeditionEnding(
      exp,
      finalMission.vitals,
      finalMission.environment,
      finalMission.decisionLog,
      finalMission.survivalScore,
      finalMission.physiologyScore,
      collapseReason,
      retreatedSafely
    );

    const criticalCount = (
      ["hr", "sbp", "dbp", "spo2", "coreTemp", "hydration", "glycogen", "fatigue"] as Array<
        keyof VitalSigns
      >
    ).filter((k) => getVitalStatus(k, finalMission.vitals[k]) === "critical").length;

    const storageResult = recordRunCompletion({
      playerName,
      expeditionId: exp.id,
      expeditionTitle: exp.title,
      difficulty,
      summary: baseSummary,
      finalHydration: finalMission.vitals.hydration,
      criticalVitalsCount: criticalCount,
    });

    setLeaderboard(storageResult.leaderboard);
    setUnlockedAchievements(storageResult.allUnlocked);
    setSurvivedExpeditions(storageResult.survivedExpeditions);
    setBestScores(storageResult.bestScores);

    setReportSummary({
      ...baseSummary,
      newlyUnlockedAchievements: storageResult.newlyUnlocked,
    });
    setRoute("report");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSelectOption = (option: DecisionOption) => {
    if (!mission || mission.pendingOutcome) return;
    const exp =
      EXPEDITIONS.find((e) => e.id === mission.expeditionId) || EXPEDITIONS[0];
    const scenario = exp.scenarios[mission.stageIndex];

    const { nextVitals, nextEnv } = applyPhysiologyStep(
      mission.vitals,
      mission.environment,
      option,
      difficulty,
      exp.id
    );

    const logEntry: DecisionLogEntry = {
      stageNumber: scenario.stageNumber,
      scenarioTitle: scenario.title,
      choiceId: option.id,
      choiceLabel: option.label,
      knowledgeQuality: option.knowledgeQuality,
      conceptId: option.conceptId,
      conceptTitle: option.conceptTitle,
      vitalsBefore: { ...mission.vitals },
      vitalsAfter: { ...nextVitals },
      causalChain: option.causalChain,
      insideBodyExplanation: option.insideBodyExplanation,
      improvementNote: option.improvementNote,
      survivalScoreDelta: option.survivalScoreDelta,
      physiologyScoreDelta: option.physiologyScoreDelta,
      itemsUsedBeforeChoice: mission.itemsUsedThisStage,
    };

    const collapseReason = checkCollapseReason(nextVitals, nextEnv);
    const retreatedSafely = Boolean(option.intervention.tacticalRetreat) && !collapseReason;

    playQuestTone(collapseReason ? "warn" : "step", soundEnabled);

    const nextHistoryPoint = buildHistoryPoint(
      mission.history.length,
      `Stage ${scenario.stageNumber}`,
      nextVitals,
      nextEnv,
      option.label
    );

    const durationHours = option.intervention.durationHours || 2;
    const updatedMission: ActiveMissionState = {
      ...mission,
      elapsedHours: Math.round((mission.elapsedHours + durationHours) * 10) / 10,
      lastTravelHours: durationHours,
      previousVitals: mission.vitals,
      vitals: nextVitals,
      environment: nextEnv,
      history: [...mission.history, nextHistoryPoint],
      decisionLog: [...mission.decisionLog, logEntry],
      survivalScore: mission.survivalScore + option.survivalScoreDelta,
      physiologyScore: mission.physiologyScore + option.physiologyScoreDelta,
      pendingOutcome: logEntry,
      quizSelectedIndex: null,
      lastUsedItemMessage: null,
      collapseReason,
      retreatedSafely,
    };

    clearTravelTimer();
    setIsTraveling(true);
    setMission(updatedMission);
    travelTimerRef.current = setTimeout(() => {
      setIsTraveling(false);
      travelTimerRef.current = null;
    }, 1400);
  };

  const handleAnswerQuestQuiz = (selectedIndex: number) => {
    if (!mission || !mission.pendingOutcome || mission.quizSelectedIndex !== null) return;
    const exp =
      EXPEDITIONS.find((e) => e.id === mission.expeditionId) || EXPEDITIONS[0];
    const scenario = exp.scenarios[mission.stageIndex];
    const quiz = scenario.questQuestion;
    const isCorrect = selectedIndex === quiz.correctIndex;

    let updatedVitals = { ...mission.vitals };
    const updatedEnv = { ...mission.environment };

    if (isCorrect) {
      playQuestTone("good", soundEnabled);
      if (quiz.bonusVitals) {
        if (quiz.bonusVitals.spo2) {
          updatedVitals.spo2 = clamp(
            Math.round((updatedVitals.spo2 + quiz.bonusVitals.spo2) * 10) / 10,
            55,
            99.5
          );
        }
        if (quiz.bonusVitals.glycogen) {
          updatedVitals.glycogen = clamp(
            updatedVitals.glycogen + quiz.bonusVitals.glycogen,
            0,
            100
          );
        }
        if (quiz.bonusVitals.hydration) {
          updatedVitals.hydration = clamp(
            updatedVitals.hydration + quiz.bonusVitals.hydration,
            45,
            100
          );
        }
        if (quiz.bonusVitals.fatigue) {
          updatedVitals.fatigue = clamp(
            updatedVitals.fatigue + quiz.bonusVitals.fatigue,
            0,
            100
          );
        }
        if (quiz.bonusVitals.coreTemp) {
          updatedVitals.coreTemp = clamp(
            Math.round((updatedVitals.coreTemp + quiz.bonusVitals.coreTemp) * 10) / 10,
            28,
            42
          );
        }
        if (quiz.bonusVitals.hr) {
          updatedVitals.hr = clamp(updatedVitals.hr + quiz.bonusVitals.hr, 35, 200);
        }
      }
      if (
        quiz.bonusLabel.includes("Blood Salt") &&
        updatedEnv.serumSodiumMeqL !== undefined
      ) {
        updatedEnv.serumSodiumMeqL = clamp(
          Math.round((updatedEnv.serumSodiumMeqL + 2.0) * 10) / 10,
          120,
          150
        );
      }
    } else {
      playQuestTone("warn", soundEnabled);
    }

    const updatedLog = mission.decisionLog.map((entry, idx) =>
      idx === mission.decisionLog.length - 1
        ? { ...entry, quizAnsweredCorrect: isCorrect, vitalsAfter: updatedVitals }
        : entry
    );

    // Re-check collapse in case bonus saved them or leave existing collapse check
    const collapseReason = checkCollapseReason(updatedVitals, updatedEnv);

    setMission({
      ...mission,
      vitals: updatedVitals,
      environment: updatedEnv,
      decisionLog: updatedLog,
      physiologyScore: mission.physiologyScore + (isCorrect ? 40 : 0),
      quizSelectedIndex: selectedIndex,
      collapseReason,
    });
  };

  const handleAdvanceStage = () => {
    if (!mission) return;
    clearTravelTimer();
    setIsTraveling(false);
    const exp =
      EXPEDITIONS.find((e) => e.id === mission.expeditionId) || EXPEDITIONS[0];

    if (
      mission.collapseReason ||
      mission.retreatedSafely ||
      mission.stageIndex + 1 >= exp.scenarios.length
    ) {
      finalizeRun(mission, mission.collapseReason, mission.retreatedSafely);
      return;
    }

    const nextStageIdx = mission.stageIndex + 1;
    const autoFind = pickScavengedSupply(
      mission.expeditionId,
      mission.inventory,
      nextStageIdx,
      "auto-route"
    );

    if (autoFind.foundItem) {
      playQuestTone("good", soundEnabled);
    }

    setMission({
      ...mission,
      stageIndex: nextStageIdx,
      inventory: autoFind.updatedInventory,
      pendingOutcome: null,
      quizSelectedIndex: null,
      itemsUsedThisStage: [],
      lastUsedItemMessage: null,
      trailFindMessage: autoFind.foundItem ? autoFind.discoveryMessage : null,
      scavengedThisStage: false,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const activeExpedition = mission
    ? EXPEDITIONS.find((e) => e.id === mission.expeditionId) || EXPEDITIONS[0]
    : EXPEDITIONS[0];

  const activeCharacter = mission
    ? CHARACTERS.find((c) => c.id === mission.characterId) || CHARACTERS[0]
    : CHARACTERS.find((c) => c.id === selectedCharacterId) || CHARACTERS[0];

  const handlePrimaryHeaderAction = () => {
    if (mission && route === "playing") {
      clearTravelTimer();
      setIsTraveling(false);
      setShowCinematicIntro(false);
      setMission(null);
      setRoute("expeditions");
    } else if (mission && route !== "report") {
      setRoute("playing");
    } else {
      startExpedition("everest");
    }
  };

  return (
    <div className="min-h-screen bg-[#070A0F] text-slate-100 flex flex-col">
      <TopNav
        activeRoute={route}
        isPlaying={Boolean(mission) && route !== "report"}
        onNavigate={(r) => setRoute(r)}
        onPrimaryAction={handlePrimaryHeaderAction}
      />

      <main className="flex-1">
        {route === "expeditions" && (
          <IntroSetupView
            playerName={playerName}
            onPlayerNameChange={handlePlayerNameChange}
            selectedCharacterId={selectedCharacterId}
            onCharacterChange={setSelectedCharacterId}
            characters={CHARACTERS}
            difficulty={difficulty}
            onDifficultyChange={setDifficulty}
            expeditions={EXPEDITIONS}
            survivedExpeditions={survivedExpeditions}
            bestScores={bestScores}
            onStartExpedition={startExpedition}
            onOpenLibrary={() => setRoute("library")}
          />
        )}

        {route === "playing" && mission && showCinematicIntro && (
          <CinematicJourneyIntro
            playerName={playerName}
            character={activeCharacter}
            difficulty={difficulty}
            expedition={activeExpedition}
            onDepart={() => {
              playQuestTone("good", soundEnabled);
              setShowCinematicIntro(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onBack={() => {
              clearTravelTimer();
              setIsTraveling(false);
              setShowCinematicIntro(false);
              setMission(null);
              setRoute("expeditions");
            }}
          />
        )}

        {route === "playing" && mission && !showCinematicIntro && (
          <GameplayView
            playerName={playerName}
            character={activeCharacter}
            difficulty={difficulty}
            expedition={activeExpedition}
            currentScenario={activeExpedition.scenarios[mission.stageIndex]}
            stageIndex={mission.stageIndex}
            totalStages={activeExpedition.scenarios.length}
            vitals={mission.vitals}
            previousVitals={mission.previousVitals}
            environment={mission.environment}
            inventory={mission.inventory}
            survivalScore={mission.survivalScore}
            physiologyScore={mission.physiologyScore}
            elapsedHours={mission.elapsedHours}
            isTraveling={isTraveling}
            lastTravelHours={mission.lastTravelHours}
            pendingOutcome={mission.pendingOutcome}
            quizSelectedIndex={mission.quizSelectedIndex}
            lastUsedItemMessage={mission.lastUsedItemMessage}
            trailFindMessage={mission.trailFindMessage}
            scavengedThisStage={mission.scavengedThisStage}
            soundEnabled={soundEnabled}
            onToggleSound={() => setSoundEnabled((prev) => !prev)}
            onSkipTravel={() => {
              clearTravelTimer();
              setIsTraveling(false);
            }}
            onUseInventoryItem={handleUseInventoryItem}
            onScavengeSupply={handleScavengeSupply}
            onSelectOption={handleSelectOption}
            onAnswerQuestQuiz={handleAnswerQuestQuiz}
            onAdvanceStage={handleAdvanceStage}
            onRestart={() => startExpedition(activeExpedition.id)}
          />
        )}

        {route === "report" && mission && reportSummary && (
          <ExpeditionReportView
            playerName={playerName}
            difficulty={difficulty}
            expedition={activeExpedition}
            summary={reportSummary}
            history={mission.history}
            decisionLog={mission.decisionLog}
            onReplay={() => startExpedition(activeExpedition.id)}
            onChooseNew={() => {
              setMission(null);
              setReportSummary(null);
              setRoute("expeditions");
            }}
            onViewLeaderboard={() => setRoute("leaderboard")}
          />
        )}

        {(route === "library" || route === "sources") && (
          <PhysiologyLibraryView
            initialTab={route === "sources" ? "sources" : "library"}
          />
        )}

        {route === "leaderboard" && (
          <LeaderboardView
            entries={leaderboard}
            unlockedAchievements={unlockedAchievements}
            onClearLeaderboard={() => {
              clearLeaderboard();
              setLeaderboard([]);
            }}
          />
        )}
      </main>
    </div>
  );
}
