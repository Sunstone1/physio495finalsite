import type { ExpeditionId, VitalSigns } from "../types/game";
import { clamp } from "../engine/physiology";

export function resolveAssetUrl(assetPath: string): string {
  if (!assetPath) return assetPath;
  if (/^(https?:|data:|blob:)/i.test(assetPath)) return assetPath;
  const base = import.meta.env.BASE_URL || "/";
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  const cleanPath = assetPath.startsWith("/") ? assetPath.slice(1) : assetPath;
  return `${normalizedBase}${cleanPath}`;
}

export function getStageSceneImage(
  expeditionId: ExpeditionId,
  stageIndex: number
): string {
  switch (expeditionId) {
    case "everest":
      return resolveAssetUrl(
        stageIndex >= 3
          ? "/src/assets/images/scene_everest_storm_1796166358698.jpg"
          : "/src/assets/images/expedition_everest_1796165013509.jpg"
      );
    case "desert":
      return resolveAssetUrl(
        stageIndex >= 3
          ? "/src/assets/images/scene_desert_dusk_1796166360203.jpg"
          : "/src/assets/images/expedition_desert_1796165014768.jpg"
      );
    case "arctic":
      return resolveAssetUrl(
        stageIndex >= 3
          ? "/src/assets/images/scene_arctic_cabin_1796166361686.jpg"
          : "/src/assets/images/expedition_arctic_1796165015974.jpg"
      );
    case "deep":
      return resolveAssetUrl(
        stageIndex >= 3
          ? "/src/assets/images/scene_deep_abyss_1796166751229.jpg"
          : "/src/assets/images/expedition_deep_1796165014011.jpg"
      );
    case "ultramarathon":
      return resolveAssetUrl(
        stageIndex >= 3
          ? "/src/assets/images/scene_ultra_night_1796166750476.jpg"
          : "/src/assets/images/expedition_ultramarathon_1796165015513.jpg"
      );
  }
}

export function computeOverallConditionPct(vitals: VitalSigns): number {
  const spo2Score = clamp(((vitals.spo2 - 60) / 39) * 100, 0, 100);
  const hydScore = clamp(((vitals.hydration - 52) / 48) * 100, 0, 100);
  const glyScore = clamp(vitals.glycogen, 0, 100);
  const tempDeviation = Math.abs(vitals.coreTemp - 37.0);
  const tempScore = clamp(100 - tempDeviation * 18, 0, 100);
  const staminaScore = clamp(100 - vitals.fatigue, 0, 100);

  return Math.round(
    spo2Score * 0.26 +
      hydScore * 0.24 +
      tempScore * 0.22 +
      glyScore * 0.14 +
      staminaScore * 0.14
  );
}
