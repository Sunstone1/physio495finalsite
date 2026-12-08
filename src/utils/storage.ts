import type {
  DifficultyId,
  EndingSummary,
  ExpeditionId,
  LeaderboardEntry,
} from "../types/game";

const LEADERBOARD_KEY = "human_limit_leaderboard_v1";
const ACHIEVEMENTS_KEY = "human_limit_achievements_v1";
const SURVIVED_EXPEDITIONS_KEY = "human_limit_survived_expeditions_v1";
const PLAYER_NAME_KEY = "human_limit_player_name_v1";
const BEST_SCORES_KEY = "human_limit_best_scores_v1";

export function loadPlayerName(): string {
  try {
    return localStorage.getItem(PLAYER_NAME_KEY) || "Dr. Elena Vance";
  } catch {
    return "Dr. Elena Vance";
  }
}

export function savePlayerName(name: string): void {
  try {
    localStorage.setItem(PLAYER_NAME_KEY, name);
  } catch {
    // ignore storage quota errors
  }
}

export function loadLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLeaderboardEntry(entry: LeaderboardEntry): LeaderboardEntry[] {
  const existing = loadLeaderboard();
  const updated = [...existing, entry]
    .sort((a, b) => b.totalScore - a.totalScore)
    .slice(0, 50);
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return updated;
}

export function clearLeaderboard(): void {
  try {
    localStorage.removeItem(LEADERBOARD_KEY);
  } catch {
    // ignore
  }
}

export function loadUnlockedAchievements(): string[] {
  try {
    const raw = localStorage.getItem(ACHIEVEMENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function loadSurvivedExpeditions(): ExpeditionId[] {
  try {
    const raw = localStorage.getItem(SURVIVED_EXPEDITIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function loadBestScores(): Partial<Record<ExpeditionId, number>> {
  try {
    const raw = localStorage.getItem(BEST_SCORES_KEY);
    if (!raw) return {};
    return JSON.parse(raw) || {};
  } catch {
    return {};
  }
}

export function recordRunCompletion(params: {
  playerName: string;
  expeditionId: ExpeditionId;
  expeditionTitle: string;
  difficulty: DifficultyId;
  summary: Omit<EndingSummary, "newlyUnlockedAchievements">;
  finalHydration: number;
  criticalVitalsCount: number;
}): {
  newlyUnlocked: string[];
  allUnlocked: string[];
  leaderboard: LeaderboardEntry[];
  survivedExpeditions: ExpeditionId[];
  bestScores: Partial<Record<ExpeditionId, number>>;
} {
  const {
    playerName,
    expeditionId,
    expeditionTitle,
    difficulty,
    summary,
    finalHydration,
    criticalVitalsCount,
  } = params;

  const entry: LeaderboardEntry = {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    playerName: playerName.trim() || "Anonymous Explorer",
    expeditionId,
    expeditionTitle,
    difficulty,
    outcomeType: summary.outcomeType,
    survived: summary.survived,
    totalScore: summary.totalScore,
    survivalScore: summary.finalSurvivalScore,
    physiologyScore: summary.finalPhysiologyScore,
    dateIso: new Date().toISOString(),
  };

  const leaderboard = saveLeaderboardEntry(entry);

  // Track survived expeditions
  const survivedSet = new Set<ExpeditionId>(loadSurvivedExpeditions());
  if (summary.survived && summary.missionCompleted) {
    survivedSet.add(expeditionId);
  }
  const survivedExpeditions = Array.from(survivedSet);
  try {
    localStorage.setItem(SURVIVED_EXPEDITIONS_KEY, JSON.stringify(survivedExpeditions));
  } catch {
    // ignore
  }

  // Track best score per expedition
  const bestScores = loadBestScores();
  if (!bestScores[expeditionId] || summary.totalScore > (bestScores[expeditionId] || 0)) {
    bestScores[expeditionId] = summary.totalScore;
    try {
      localStorage.setItem(BEST_SCORES_KEY, JSON.stringify(bestScores));
    } catch {
      // ignore
    }
  }

  // Evaluate achievements
  const prevUnlocked = new Set<string>(loadUnlockedAchievements());
  const candidates: string[] = [];

  if (summary.survived && summary.missionCompleted) {
    if (expeditionId === "everest") candidates.push("everest_summiteer");
    if (expeditionId === "desert") candidates.push("desert_thermoregulator");
    if (expeditionId === "deep") candidates.push("deep_baroreflex");
    if (expeditionId === "ultramarathon") candidates.push("ultra_endurance");
    if (expeditionId === "arctic") candidates.push("arctic_thermogenesis");
  }

  if (summary.outcomeType === "tactical_retreat") {
    candidates.push("wise_retreat");
  }
  if (summary.outcomeType === "optimal_mastery") {
    candidates.push("optimal_homeostasis");
  }
  if (summary.survived && difficulty === "physiologist") {
    candidates.push("physiologist_tier");
  }
  if (summary.survived && finalHydration >= 85) {
    candidates.push("hydration_guardian");
  }
  if (summary.finalPhysiologyScore >= 400) {
    candidates.push("knowledge_scholar");
  }
  if (
    (["everest", "desert", "deep", "ultramarathon", "arctic"] as ExpeditionId[]).every((id) =>
      survivedSet.has(id)
    )
  ) {
    candidates.push("five_environments");
  }
  if (summary.survived && criticalVitalsCount === 0) {
    candidates.push("zero_panic");
  }

  const newlyUnlocked = candidates.filter((id) => !prevUnlocked.has(id));
  for (const id of newlyUnlocked) {
    prevUnlocked.add(id);
  }
  const allUnlocked = Array.from(prevUnlocked);

  try {
    localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(allUnlocked));
  } catch {
    // ignore
  }

  return {
    newlyUnlocked,
    allUnlocked,
    leaderboard,
    survivedExpeditions,
    bestScores,
  };
}
