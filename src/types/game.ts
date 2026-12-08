export type DifficultyId = "explorer" | "expedition" | "physiologist";

export type ExpeditionId =
  | "everest"
  | "desert"
  | "deep"
  | "ultramarathon"
  | "arctic";

export type CharacterId = "maya" | "leo" | "samira";

export interface PlayableCharacter {
  id: CharacterId;
  name: string;
  role: string;
  bio: string;
  perkLabel: string;
  portraitPath: string;
  accentColor: string;
  suitColor: string;
  hairColor: string;
  skinTone: string;
  startingBonuses: {
    hydration?: number;
    glycogen?: number;
    spo2?: number;
    acclimatizationPct?: number;
    fatigue?: number;
    coreTemp?: number;
  };
}

export type VitalStatus = "nominal" | "caution" | "critical";

export interface VitalSigns {
  hr: number; // bpm
  sbp: number; // mmHg systolic
  dbp: number; // mmHg diastolic
  spo2: number; // % Blood Oxygen
  coreTemp: number; // Celsius
  hydration: number; // % Body Water
  glycogen: number; // % Stored Sugar Fuel
  fatigue: number; // % Tiredness
}

export interface EnvironmentalState {
  ambientTempC: number;
  altitudeM?: number;
  inspiredPo2MmHg?: number;
  acclimatizationPct?: number;
  depthM?: number;
  pressureAta?: number;
  narcosisRiskPct?: number;
  serumSodiumMeqL?: number;
  sweatRateLPerHr?: number;
  windChillC?: number;
  distanceKm?: number;
  totalDistanceKm?: number;
  wetnessPct?: number;
  extraNotes?: string;
}

export interface PhysiologyHistoryPoint {
  step: number;
  stageLabel: string;
  vitals: VitalSigns;
  environment: EnvironmentalState;
  eventTitle: string;
}

export interface InventoryItemEffect {
  spo2Delta?: number;
  hydrationDelta?: number;
  glycogenDelta?: number;
  coreTempDelta?: number;
  fatigueDelta?: number;
  hrDelta?: number;
  acclimatizationDelta?: number;
  sodiumDelta?: number;
  wetnessDelta?: number;
  narcosisDelta?: number;
  explanation: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: "respiratory" | "hydration" | "metabolic" | "thermal";
  quantity: number;
  maxQuantity: number;
  description: string;
  physiologicalAction: string;
  effect: InventoryItemEffect;
}

export interface PhysiologyIntervention {
  exertion: number;
  durationHours: number;
  ambientTempChangeC?: number;
  altitudeChangeM?: number;
  depthChangeM?: number;
  distanceChangeKm?: number;
  fluidIntakeL?: number;
  electrolyteLoad?: number;
  carbIntakeG?: number;
  supplementalO2Boost?: number;
  acclimatizationBoost?: number;
  insulationBonusC?: number;
  coolingActionC?: number;
  wetnessChangePct?: number;
  hyperventilationPreDive?: boolean;
  rapidAscent?: boolean;
  tacticalRetreat?: boolean;
  directVitalOverrides?: Partial<VitalSigns>;
}

export interface DecisionOption {
  id: string;
  label: string;
  subtitle: string;
  strategyType: "conservative" | "balanced" | "aggressive" | "retreat";
  knowledgeQuality: "optimal" | "mixed" | "risky";
  physiologyScoreDelta: number;
  survivalScoreDelta: number;
  conceptId: string;
  conceptTitle: string;
  intervention: PhysiologyIntervention;
  outcomeNarrative: string;
  insideBodyExplanation: string;
  causalChain: string[];
  improvementNote?: string;
}

export interface QuestQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  bonusLabel: string;
  bonusVitals?: Partial<VitalSigns>;
}

export interface Scenario {
  id: string;
  stageNumber: number;
  title: string;
  locationLabel: string;
  telemetryTag: string;
  narrative: string;
  emergencyAlert?: string;
  vitalConditionedNotes?: Array<{
    condition: (v: VitalSigns, env: EnvironmentalState) => boolean;
    message: string;
  }>;
  options: DecisionOption[];
  questQuestion: QuestQuestion;
}

export interface Expedition {
  id: ExpeditionId;
  title: string;
  subtitle: string;
  imagePath: string;
  accentColor: string;
  primarySystems: string[];
  summary: string;
  initialVitals: VitalSigns;
  initialEnvironment: EnvironmentalState;
  initialInventory: InventoryItem[];
  scenarios: Scenario[];
}

export interface DecisionLogEntry {
  stageNumber: number;
  scenarioTitle: string;
  choiceId: string;
  choiceLabel: string;
  knowledgeQuality: "optimal" | "mixed" | "risky";
  conceptId: string;
  conceptTitle: string;
  vitalsBefore: VitalSigns;
  vitalsAfter: VitalSigns;
  causalChain: string[];
  insideBodyExplanation: string;
  improvementNote?: string;
  survivalScoreDelta: number;
  physiologyScoreDelta: number;
  itemsUsedBeforeChoice: string[];
  quizAnsweredCorrect?: boolean;
}

export type EndingOutcomeType =
  | "optimal_mastery"
  | "survived_strained"
  | "tactical_retreat"
  | "physiological_collapse";

export interface EndingSummary {
  outcomeType: EndingOutcomeType;
  survived: boolean;
  missionCompleted: boolean;
  headline: string;
  subheadline: string;
  collapseCause?: string;
  finalSurvivalScore: number;
  finalPhysiologyScore: number;
  totalScore: number;
  bestDecision: DecisionLogEntry | null;
  worstDecision: DecisionLogEntry | null;
  conceptsMastered: string[];
  areasForImprovement: string[];
  newlyUnlockedAchievements: string[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: "survival" | "physiology" | "mastery";
  criteriaText: string;
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  characterName?: string;
  expeditionId: ExpeditionId;
  expeditionTitle: string;
  difficulty: DifficultyId;
  outcomeType: EndingOutcomeType;
  survived: boolean;
  totalScore: number;
  survivalScore: number;
  physiologyScore: number;
  dateIso: string;
}

export interface PhysiologyConcept {
  id: string;
  title: string;
  system:
    | "Breathing & High Altitude"
    | "Heart & Body Fluids"
    | "Body Temperature"
    | "Energy & Fuel"
    | "Deep Water & Pressure";
  keyFormulaOrPrinciple: string;
  mechanismSummary: string;
  expeditionRelevance: string;
  simulationNote: string;
}

export interface AtlasMessage {
  id: string;
  role: "user" | "atlas" | "system";
  content: string;
  source?: "gemini" | "local-manual" | "error";
  timestamp: string;
}
