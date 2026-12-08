import type {
  DecisionLogEntry,
  DecisionOption,
  DifficultyId,
  EndingOutcomeType,
  EndingSummary,
  EnvironmentalState,
  Expedition,
  InventoryItem,
  PhysiologyHistoryPoint,
  VitalSigns,
  VitalStatus,
} from "../types/game";

export const DIFFICULTY_CONFIG: Record<
  DifficultyId,
  {
    label: string;
    stressMultiplier: number;
    recoveryMultiplier: number;
    description: string;
    marginSummary: string;
  }
> = {
  explorer: {
    label: "Easy (Explorer)",
    stressMultiplier: 0.78,
    recoveryMultiplier: 1.15,
    description: "Forgiving body limits so you can learn how your organs work together.",
    marginSummary: "Gentle weather stress · Faster recovery",
  },
  expedition: {
    label: "Realistic (Expedition)",
    stressMultiplier: 1.0,
    recoveryMultiplier: 1.0,
    description: "True-to-life challenge balancing time pressure with real body limits.",
    marginSummary: "Real-world stress · Normal recovery",
  },
  physiologist: {
    label: "Hard (Pro Mode)",
    stressMultiplier: 1.28,
    recoveryMultiplier: 0.85,
    description: "Tough survival limits where small mistakes stack up quickly.",
    marginSummary: "High weather stress · Slower recovery",
  },
};

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function calculateMap(sbp: number, dbp: number): number {
  return Math.round(dbp + (sbp - dbp) / 3);
}

export function computeBarometricAndPiO2(altitudeM: number): {
  barometricMmHg: number;
  piO2MmHg: number;
} {
  const pb = 760 * Math.exp(-altitudeM / 8400);
  const piO2 = Math.max(25, 0.2093 * (pb - 47));
  return {
    barometricMmHg: Math.round(pb),
    piO2MmHg: Math.round(piO2 * 10) / 10,
  };
}

function computeExpectedSpO2(
  piO2MmHg: number,
  coreTempC: number,
  acclimatizationPct: number,
  supplementalO2Boost: number,
  fatigue: number
): number {
  const hyperventilationBenefit = 4 + (acclimatizationPct / 100) * 9;
  const effectivePiO2 = piO2MmHg + supplementalO2Boost * 1.4;
  const paO2 = Math.max(24, effectivePiO2 - (38 - hyperventilationBenefit) / 0.85);

  const tempShift = (coreTempC - 37.0) * 1.6;
  const fatigueShift = (fatigue / 100) * 2.2;
  const p50 = 26.8 + tempShift + fatigueShift;

  const n = 2.7;
  const spo2 = (100 * Math.pow(paO2, n)) / (Math.pow(paO2, n) + Math.pow(p50, n));
  return clamp(Math.round(spo2 * 10) / 10, 55, 99.5);
}

export function getVitalStatus(vital: keyof VitalSigns, value: number): VitalStatus {
  switch (vital) {
    case "hr":
      if (value < 45 || value > 165) return "critical";
      if (value < 54 || value > 130) return "caution";
      return "nominal";
    case "sbp":
      if (value < 84 || value > 175) return "critical";
      if (value < 95 || value > 148) return "caution";
      return "nominal";
    case "dbp":
      if (value < 50 || value > 110) return "critical";
      if (value < 60 || value > 95) return "caution";
      return "nominal";
    case "spo2":
      if (value < 76) return "critical";
      if (value < 90) return "caution";
      return "nominal";
    case "coreTemp":
      if (value <= 33.5 || value >= 39.8) return "critical";
      if (value <= 35.4 || value >= 38.4) return "caution";
      return "nominal";
    case "hydration":
      if (value < 65) return "critical";
      if (value < 82) return "caution";
      return "nominal";
    case "glycogen":
      if (value < 18) return "critical";
      if (value < 40) return "caution";
      return "nominal";
    case "fatigue":
      if (value > 85) return "critical";
      if (value > 62) return "caution";
      return "nominal";
    default:
      return "nominal";
  }
}

export function getActiveSystemicWarnings(
  vitals: VitalSigns,
  env: EnvironmentalState
): string[] {
  const warnings: string[] = [];

  if (vitals.spo2 < 76) {
    warnings.push("Dangerously Low Oxygen: Your brain and heart are starving for oxygen.");
  } else if (vitals.spo2 < 88) {
    warnings.push("Thin Air Stress: Your lungs and heart are working overtime to grab oxygen.");
  }

  if (vitals.hydration < 68) {
    warnings.push("Severe Dehydration: Low blood water is dropping blood pressure and blocking sweat cooling.");
  } else if (vitals.hydration < 82) {
    warnings.push("Getting Dehydrated: Less water in your blood is forcing your heart to beat faster.");
  }

  if (vitals.coreTemp >= 39.6) {
    warnings.push("Heat Stroke Danger: Your body is dangerously overheated—stop moving and cool down!");
  } else if (vitals.coreTemp >= 38.4) {
    warnings.push("Overheating: Blood is rushing to your skin to dump heat, tiring out your heart.");
  } else if (vitals.coreTemp <= 33.6) {
    warnings.push("Severe Cold Danger: Body temp is dangerously low; shivering may stop soon.");
  } else if (vitals.coreTemp <= 35.4) {
    warnings.push("Getting Too Cold: Shivering is burning through your stored sugar fuel to stay warm.");
  }

  if (vitals.glycogen < 18) {
    warnings.push("Empty Energy Tank: Low sugar fuel means weak muscles and poor shivering heat.");
  }

  if (vitals.hr > 168) {
    warnings.push("Heart Racing Too Fast: Heartbeats are too rapid to pump blood efficiently.");
  } else if (vitals.hr < 44) {
    warnings.push("Heart Beating Too Slowly: Low pulse may reduce blood flow to your brain.");
  }

  if (env.serumSodiumMeqL !== undefined && env.serumSodiumMeqL < 131) {
    warnings.push("Low Blood Salt: Too much plain water without salt is making your cells swell.");
  }

  if (env.narcosisRiskPct !== undefined && env.narcosisRiskPct > 55) {
    warnings.push("Deep Water Fog: High water pressure is making it harder to think clearly.");
  }

  if (vitals.fatigue > 86) {
    warnings.push("Exhausted: Muscles and brain are severely worn down—risk of stumbling.");
  }

  return warnings;
}

export function checkCollapseReason(
  vitals: VitalSigns,
  env: EnvironmentalState
): string | null {
  if (vitals.spo2 <= 61) {
    return "Your Blood Oxygen fell to 61% or below, causing you to pass out from lack of oxygen.";
  }
  if (vitals.coreTemp >= 41.2) {
    return "Your Body Temp climbed to 41.2 C or above, causing severe heat stroke.";
  }
  if (vitals.coreTemp <= 30.8) {
    return "Your Body Temp dropped to 30.8 C or below, causing severe hypothermia.";
  }
  if (vitals.hydration <= 52) {
    return "Severe water loss dropped your blood volume too low to keep blood pressure up.";
  }
  if (vitals.sbp <= 72) {
    return "Your Blood Pressure fell too low (<= 72 mmHg) to reach your brain safely.";
  }
  if (vitals.hr >= 198 || vitals.hr <= 34) {
    return "Your heart could no longer keep up with extreme physical strain.";
  }
  if (env.serumSodiumMeqL !== undefined && env.serumSodiumMeqL <= 123) {
    return "Drinking too much plain water without salt caused dangerous brain swelling (low blood salt).";
  }
  return null;
}

export function applyPhysiologyStep(
  currentVitals: VitalSigns,
  currentEnv: EnvironmentalState,
  option: DecisionOption,
  difficulty: DifficultyId,
  expeditionId: string
): {
  nextVitals: VitalSigns;
  nextEnv: EnvironmentalState;
} {
  const cfg = DIFFICULTY_CONFIG[difficulty];
  const stress = cfg.stressMultiplier;
  const recov = cfg.recoveryMultiplier;
  const inv = option.intervention;

  const nextEnv: EnvironmentalState = { ...currentEnv };
  const nextVitals: VitalSigns = { ...currentVitals };

  if (inv.ambientTempChangeC) {
    nextEnv.ambientTempC = Math.round((nextEnv.ambientTempC + inv.ambientTempChangeC) * 10) / 10;
  }
  if (inv.altitudeChangeM !== undefined && nextEnv.altitudeM !== undefined) {
    nextEnv.altitudeM = Math.max(0, nextEnv.altitudeM + inv.altitudeChangeM);
    const atm = computeBarometricAndPiO2(nextEnv.altitudeM);
    nextEnv.inspiredPo2MmHg = atm.piO2MmHg;
  }
  if (inv.acclimatizationBoost && nextEnv.acclimatizationPct !== undefined) {
    nextEnv.acclimatizationPct = clamp(
      nextEnv.acclimatizationPct + inv.acclimatizationBoost * recov,
      0,
      100
    );
  }
  if (inv.depthChangeM !== undefined && nextEnv.depthM !== undefined) {
    nextEnv.depthM = Math.max(0, nextEnv.depthM + inv.depthChangeM);
    nextEnv.pressureAta = Math.round((1 + nextEnv.depthM / 10) * 100) / 100;
  }
  if (inv.distanceChangeKm !== undefined && nextEnv.distanceKm !== undefined) {
    nextEnv.distanceKm = Math.min(
      nextEnv.totalDistanceKm || 160,
      Math.round((nextEnv.distanceKm + inv.distanceChangeKm) * 10) / 10
    );
  }
  if (inv.wetnessChangePct !== undefined && nextEnv.wetnessPct !== undefined) {
    nextEnv.wetnessPct = clamp(nextEnv.wetnessPct + inv.wetnessChangePct, 0, 100);
  }

  const effectiveTemp = nextEnv.ambientTempC - (inv.coolingActionC || 0);
  const heatStressFactor = Math.max(0, (effectiveTemp - 22) / 15);
  const exertionFactor = inv.exertion;
  const duration = Math.max(0.2, inv.durationHours);

  const altitudeVentLoss =
    nextEnv.altitudeM !== undefined && nextEnv.altitudeM > 4000
      ? ((nextEnv.altitudeM - 3500) / 5000) * 3.8 * duration
      : 0;

  const coldDiuresisLoss =
    nextEnv.ambientTempC < -5 ? 2.4 * duration : 0;

  const hydrationCapacity = clamp((currentVitals.hydration - 55) / 45, 0.25, 1);
  const sweatRateLPerHr =
    expeditionId === "deep"
      ? 0.25
      : (0.25 + exertionFactor * 0.65 + heatStressFactor * 0.85) * hydrationCapacity;

  if (nextEnv.sweatRateLPerHr !== undefined) {
    nextEnv.sweatRateLPerHr = Math.round(sweatRateLPerHr * 100) / 100;
  }

  const fluidLossPct =
    (sweatRateLPerHr * 3.9 * duration + altitudeVentLoss + coldDiuresisLoss) * stress;
  const fluidGainPct = (inv.fluidIntakeL || 0) * 10.5 * recov;

  nextVitals.hydration = clamp(
    Math.round((currentVitals.hydration - fluidLossPct + fluidGainPct) * 10) / 10,
    45,
    100
  );

  if (nextEnv.serumSodiumMeqL !== undefined) {
    const sweatSodiumLoss = sweatRateLPerHr * duration * 2.1 * stress;
    const plainWaterDilution =
      (inv.fluidIntakeL || 0) > 0 && (inv.electrolyteLoad || 0) === 0
        ? (inv.fluidIntakeL || 0) * 3.2
        : 0;
    const electrolyteGain = (inv.electrolyteLoad || 0) * 0.14 * recov;
    nextEnv.serumSodiumMeqL = clamp(
      Math.round((nextEnv.serumSodiumMeqL - sweatSodiumLoss - plainWaterDilution + electrolyteGain) * 10) / 10,
      120,
      152
    );
  }

  const shiveringActive =
    currentVitals.coreTemp < 36.2 &&
    currentVitals.glycogen > 16 &&
    (nextEnv.ambientTempC < 5 || expeditionId === "deep");
  const shiveringCost = shiveringActive ? 5.8 * duration : 0;
  const hypoxiaMetabolicPenalty = currentVitals.spo2 < 85 ? 2.5 * duration : 0;
  const glycogenBurn =
    (exertionFactor * 7.8 * duration + shiveringCost + hypoxiaMetabolicPenalty) * stress;
  const glycogenRestore = ((inv.carbIntakeG || 0) * 0.34 + (exertionFactor < 0.25 ? 2.5 : 0)) * recov;

  nextVitals.glycogen = clamp(
    Math.round((currentVitals.glycogen - glycogenBurn + glycogenRestore) * 10) / 10,
    0,
    100
  );

  let tempDelta = 0;
  if (nextEnv.ambientTempC >= 26 || expeditionId === "ultramarathon") {
    const metabolicHeat = exertionFactor * 0.72 * duration;
    const ambientHeatGain = Math.max(0, (effectiveTemp - 33) * 0.08 * duration);
    const evaporativeCooling =
      (0.55 + hydrationCapacity * 0.65) * 0.82 * duration + (inv.coolingActionC ? 0.55 : 0);
    tempDelta = (metabolicHeat + ambientHeatGain) * stress - evaporativeCooling * recov;
  } else {
    const waterConductivity = expeditionId === "deep" ? 2.6 : 1 + ((nextEnv.wetnessPct || 0) / 100) * 2.2;
    const insulationC = inv.insulationBonusC || 0;
    const effectiveColdGap = Math.max(0, 36.5 - (nextEnv.ambientTempC + insulationC));
    const heatLoss = (effectiveColdGap / 42) * waterConductivity * 0.42 * duration * stress;

    const shiveringHeat =
      nextVitals.glycogen > 18
        ? (nextVitals.coreTemp < 36.3 ? 0.48 : 0.15) * duration * recov
        : 0.03 * duration;
    const exerciseHeat = exertionFactor * 0.42 * duration;
    tempDelta = exerciseHeat + shiveringHeat - heatLoss;
  }

  nextVitals.coreTemp = clamp(
    Math.round((currentVitals.coreTemp + tempDelta) * 10) / 10,
    28.0,
    42.0
  );

  if (expeditionId === "everest" && nextEnv.inspiredPo2MmHg !== undefined) {
    const targetSpO2 = computeExpectedSpO2(
      nextEnv.inspiredPo2MmHg,
      nextVitals.coreTemp,
      nextEnv.acclimatizationPct || 20,
      inv.supplementalO2Boost || 0,
      currentVitals.fatigue
    );
    const exertionalDesat = exertionFactor > 0.9 ? -3.2 * stress : 0;
    nextVitals.spo2 = clamp(
      Math.round((currentVitals.spo2 * 0.28 + (targetSpO2 + exertionalDesat) * 0.72) * 10) / 10,
      55,
      99.5
    );
  } else if (expeditionId === "deep") {
    const depth = nextEnv.depthM || 0;
    const breathHoldPenalty = inv.hyperventilationPreDive ? -15.5 * stress : 0;
    const rapidAscentPenalty = inv.rapidAscent ? -11.0 * stress : 0;
    const depthDemand = (depth / 60) * 6.5 * exertionFactor * stress;
    const recoveryO2 = depth < 5 && !inv.hyperventilationPreDive ? 9.0 * recov : 0;
    nextVitals.spo2 = clamp(
      Math.round((currentVitals.spo2 - depthDemand + breathHoldPenalty + rapidAscentPenalty + recoveryO2) * 10) / 10,
      55,
      99.5
    );

    if (nextEnv.narcosisRiskPct !== undefined) {
      const targetNarcosis = depth > 30 ? clamp((depth - 24) * 1.45 * stress, 0, 95) : 5;
      nextEnv.narcosisRiskPct = Math.round(
        clamp(nextEnv.narcosisRiskPct * 0.35 + targetNarcosis * 0.65 + (inv.rapidAscent ? 14 : 0), 0, 98)
      );
    }
  } else {
    const shockDesat = nextVitals.hydration < 66 ? -2.4 * stress : 0;
    const exertDesat = exertionFactor > 1.1 ? -1.4 : 0.6;
    nextVitals.spo2 = clamp(
      Math.round((currentVitals.spo2 + shockDesat + exertDesat) * 10) / 10,
      82,
      99.5
    );
  }

  const dehydrationDriftHr = Math.max(0, (92 - nextVitals.hydration) * 0.85);
  const hypoxiaTachyHr = Math.max(0, (93 - nextVitals.spo2) * 1.35);
  const heatHr = Math.max(0, (nextVitals.coreTemp - 37.2) * 11.5);
  const coldBradyHr = nextVitals.coreTemp < 34.5 ? -(34.5 - nextVitals.coreTemp) * 8.5 : 0;
  const divingReflexHr =
    expeditionId === "deep" && (nextEnv.depthM || 0) > 10 ? -18 + exertionFactor * 18 : 0;
  const baseWorkHr = 68 + exertionFactor * 56;

  const targetHr =
    baseWorkHr + dehydrationDriftHr + hypoxiaTachyHr + heatHr + coldBradyHr + divingReflexHr;
  nextVitals.hr = clamp(
    Math.round(currentVitals.hr * 0.25 + targetHr * 0.75),
    32,
    202
  );

  const plasmaVolumeEffect = (nextVitals.hydration - 92) * 0.85;
  const coldVasoconstriction = nextEnv.ambientTempC < 5 ? (5 - nextEnv.ambientTempC) * 0.32 : 0;
  const heatVasodilation = nextEnv.ambientTempC > 30 ? -(nextEnv.ambientTempC - 30) * 0.55 : 0;
  const sympatheticPressor = exertionFactor * 16 + Math.max(0, (90 - nextVitals.spo2) * 0.45);

  const targetSbp = 118 + plasmaVolumeEffect + coldVasoconstriction + heatVasodilation + sympatheticPressor;
  const targetDbp = 76 + plasmaVolumeEffect * 0.45 + coldVasoconstriction * 0.6 + heatVasodilation * 0.7;

  nextVitals.sbp = clamp(Math.round(currentVitals.sbp * 0.3 + targetSbp * 0.7), 66, 192);
  nextVitals.dbp = clamp(Math.round(currentVitals.dbp * 0.3 + targetDbp * 0.7), 42, 122);

  const hypoxiaFatigue = nextVitals.spo2 < 86 ? (86 - nextVitals.spo2) * 0.75 : 0;
  const glycogenFatigue = nextVitals.glycogen < 30 ? (30 - nextVitals.glycogen) * 0.55 : 0;
  const thermalFatigue = Math.abs(nextVitals.coreTemp - 37.0) * 3.8;
  const hyponatremiaFatigue =
    nextEnv.serumSodiumMeqL !== undefined && nextEnv.serumSodiumMeqL < 133
      ? (133 - nextEnv.serumSodiumMeqL) * 2.4
      : 0;

  const fatigueGain =
    (exertionFactor * 11.5 * duration + hypoxiaFatigue + glycogenFatigue + thermalFatigue + hyponatremiaFatigue) *
    stress;
  const fatigueRecovery = exertionFactor < 0.3 ? 14 * duration * recov : 0;

  nextVitals.fatigue = clamp(
    Math.round((currentVitals.fatigue + fatigueGain - fatigueRecovery) * 10) / 10,
    0,
    100
  );

  if (inv.directVitalOverrides) {
    for (const [k, v] of Object.entries(inv.directVitalOverrides)) {
      if (typeof v === "number") {
        const key = k as keyof VitalSigns;
        nextVitals[key] = v;
      }
    }
  }

  return { nextVitals, nextEnv };
}

export function applyInventoryItem(
  vitals: VitalSigns,
  env: EnvironmentalState,
  item: InventoryItem
): {
  nextVitals: VitalSigns;
  nextEnv: EnvironmentalState;
} {
  const nextVitals = { ...vitals };
  const nextEnv = { ...env };
  const ef = item.effect;

  if (ef.spo2Delta) nextVitals.spo2 = clamp(Math.round((nextVitals.spo2 + ef.spo2Delta) * 10) / 10, 55, 99.5);
  if (ef.hydrationDelta) nextVitals.hydration = clamp(Math.round((nextVitals.hydration + ef.hydrationDelta) * 10) / 10, 45, 100);
  if (ef.glycogenDelta) nextVitals.glycogen = clamp(Math.round((nextVitals.glycogen + ef.glycogenDelta) * 10) / 10, 0, 100);
  if (ef.coreTempDelta) nextVitals.coreTemp = clamp(Math.round((nextVitals.coreTemp + ef.coreTempDelta) * 10) / 10, 28, 42);
  if (ef.fatigueDelta) nextVitals.fatigue = clamp(Math.round((nextVitals.fatigue + ef.fatigueDelta) * 10) / 10, 0, 100);
  if (ef.hrDelta) nextVitals.hr = clamp(Math.round(nextVitals.hr + ef.hrDelta), 35, 200);

  if (ef.hydrationDelta && ef.hydrationDelta > 0) {
    nextVitals.sbp = clamp(Math.round(nextVitals.sbp + ef.hydrationDelta * 0.45), 70, 185);
    nextVitals.hr = clamp(Math.round(nextVitals.hr - ef.hydrationDelta * 0.35), 40, 195);
  }

  if (ef.acclimatizationDelta && nextEnv.acclimatizationPct !== undefined) {
    nextEnv.acclimatizationPct = clamp(nextEnv.acclimatizationPct + ef.acclimatizationDelta, 0, 100);
  }
  if (ef.sodiumDelta && nextEnv.serumSodiumMeqL !== undefined) {
    nextEnv.serumSodiumMeqL = clamp(Math.round((nextEnv.serumSodiumMeqL + ef.sodiumDelta) * 10) / 10, 120, 150);
  }
  if (ef.wetnessDelta && nextEnv.wetnessPct !== undefined) {
    nextEnv.wetnessPct = clamp(nextEnv.wetnessPct + ef.wetnessDelta, 0, 100);
  }
  if (ef.narcosisDelta && nextEnv.narcosisRiskPct !== undefined) {
    nextEnv.narcosisRiskPct = clamp(nextEnv.narcosisRiskPct + ef.narcosisDelta, 0, 100);
  }

  return { nextVitals, nextEnv };
}

export function evaluateExpeditionEnding(
  expedition: Expedition,
  finalVitals: VitalSigns,
  finalEnv: EnvironmentalState,
  decisionLog: DecisionLogEntry[],
  survivalScore: number,
  physiologyScore: number,
  collapseReason: string | null,
  retreatedSafely: boolean
): Omit<EndingSummary, "newlyUnlockedAchievements"> {
  const optimalDecisions = decisionLog.filter((d) => d.knowledgeQuality === "optimal").length;
  const totalDecisions = decisionLog.length || 1;
  const conceptsMastered = Array.from(
    new Set(
      decisionLog
        .filter((d) => d.knowledgeQuality === "optimal")
        .map((d) => d.conceptTitle)
    )
  );
  const areasForImprovement = Array.from(
    new Set(
      decisionLog
        .filter((d) => d.knowledgeQuality !== "optimal")
        .map((d) => d.improvementNote || `${d.conceptTitle}: Review this body trade-off`)
    )
  );

  const sortedByQuality = [...decisionLog].sort(
    (a, b) =>
      b.physiologyScoreDelta + b.survivalScoreDelta - (a.physiologyScoreDelta + a.survivalScoreDelta)
  );
  const bestDecision = sortedByQuality[0] || null;
  const worstDecision =
    sortedByQuality.length > 1 ? sortedByQuality[sortedByQuality.length - 1] : null;

  let outcomeType: EndingOutcomeType;
  let survived = true;
  let missionCompleted = true;
  let headline = "";
  let subheadline = "";

  if (collapseReason) {
    outcomeType = "physiological_collapse";
    survived = false;
    missionCompleted = false;
    headline = "Body Overwhelmed — Quest Failed";
    subheadline = `Your body crossed a critical survival limit during ${expedition.title}.`;
  } else if (retreatedSafely) {
    outcomeType = "tactical_retreat";
    survived = true;
    missionCompleted = false;
    headline = "Smart Turn-Around — Made It Back Alive";
    subheadline =
      "Listening to your body's warning signs, you turned back in time and reached safety alive.";
  } else {
    const warnings = getActiveSystemicWarnings(finalVitals, finalEnv);
    if (optimalDecisions >= Math.ceil(totalDecisions * 0.6) && warnings.length <= 1) {
      outcomeType = "optimal_mastery";
      headline = "Quest Complete — Body Balance Mastered!";
      subheadline = `You finished ${expedition.title} with smart pacing, good supply timing, and steady vital signs.`;
    } else {
      outcomeType = "survived_strained";
      headline = "Quest Complete — Barely Made It!";
      subheadline = `You reached the end of ${expedition.title}, though heavy physical stress left your body close to its limit.`;
    }
  }

  const retreatBonus = retreatedSafely ? 120 : 0;
  const vitalBonus = survived
    ? Math.round(finalVitals.spo2 * 1.1 + finalVitals.hydration * 1.1 + (100 - finalVitals.fatigue) * 0.8)
    : 0;
  const finalSurvivalScore = Math.max(0, survivalScore + vitalBonus + retreatBonus);
  const finalPhysiologyScore = Math.max(0, physiologyScore);
  const totalScore = finalSurvivalScore + finalPhysiologyScore;

  return {
    outcomeType,
    survived,
    missionCompleted,
    headline,
    subheadline,
    collapseCause: collapseReason || undefined,
    finalSurvivalScore,
    finalPhysiologyScore,
    totalScore,
    bestDecision,
    worstDecision,
    conceptsMastered,
    areasForImprovement,
  };
}

export function generateLocalPhysiologyHint(
  vitals: VitalSigns,
  env: EnvironmentalState,
  expeditionId: string
): string {
  const warnings = getActiveSystemicWarnings(vitals, env);
  const lines: string[] = [];

  if (warnings.length > 0) {
    lines.push(`Top Body Alert: ${warnings[0]}`);
  } else {
    lines.push("Body Check: Your vitals are steady right now, though the trail ahead gets tougher.");
  }

  if (expeditionId === "everest") {
    lines.push(
      `Mountain Air Tip: At ${env.altitudeM ?? 6000} m, your Blood Oxygen is ${vitals.spo2.toFixed(1)}%. Breathing faster brings in more oxygen, but also dries out your body fast. Think about pacing slowly and drinking warm fluids.`
    );
  } else if (expeditionId === "desert") {
    lines.push(
      `Desert Heat Tip: Body Water is ${Math.round(vitals.hydration)}% and Blood Salt is ${env.serumSodiumMeqL?.toFixed(1) ?? 138}. Sweating cools you down, but needs both water AND salt—plain water alone weakens your salt balance.`
    );
  } else if (expeditionId === "deep") {
    lines.push(
      `Deep Water Tip: At ${env.depthM ?? 0} m underwater, Carbon Dioxide (CO2)—not low oxygen—gives you the urge to breathe. Stay calm, save oxygen, and never breathe fast right before diving.`
    );
  } else if (expeditionId === "ultramarathon") {
    lines.push(
      `Long Run Tip: Stored Energy is ${Math.round(vitals.glycogen)}% and Body Temp is ${vitals.coreTemp.toFixed(1)} C. Running too fast burns up sugar fuel quickly, while drinking only plain water lowers blood salt.`
    );
  } else {
    lines.push(
      `Freezing Cold Tip: Body Temp is ${vitals.coreTemp.toFixed(1)} C and Stored Energy is ${Math.round(vitals.glycogen)}%. Shivering makes heat, but burns lots of sugar fuel—and wet clothes pull heat away 25x faster.`
    );
  }

  return lines.join(" ");
}

export function buildHistoryPoint(
  step: number,
  stageLabel: string,
  vitals: VitalSigns,
  environment: EnvironmentalState,
  eventTitle: string
): PhysiologyHistoryPoint {
  return {
    step,
    stageLabel,
    vitals: { ...vitals },
    environment: { ...environment },
    eventTitle,
  };
}
