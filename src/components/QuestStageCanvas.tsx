import React from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Clock,
  Flag,
  ListChecks,
  MapPin,
  Package,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import type {
  EnvironmentalState,
  Expedition,
  PlayableCharacter,
  VitalSigns,
} from "../types/game";
import {
  computeOverallConditionPct,
  getStageSceneImage,
  resolveAssetUrl,
} from "../utils/sceneMedia";

interface QuestStageCanvasProps {
  character: PlayableCharacter;
  expedition: Expedition;
  stageIndex: number;
  totalStages: number;
  vitals: VitalSigns;
  environment: EnvironmentalState;
  elapsedHours: number;
  isMoving: boolean;
  controlsEnabled: boolean;
  hasSupplyCrate: boolean;
  hasEmptySupply: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onCollectCrate: () => void;
  onReachCheckpoint: () => void;
  onOpenOptions: () => void;
}

type MoveDir = "left" | "right" | "up" | "down";

export const QuestStageCanvas: React.FC<QuestStageCanvasProps> = ({
  character,
  expedition,
  stageIndex,
  totalStages,
  vitals,
  elapsedHours,
  isMoving,
  controlsEnabled,
  hasSupplyCrate,
  hasEmptySupply,
  soundEnabled,
  onToggleSound,
  onCollectCrate,
  onReachCheckpoint,
  onOpenOptions,
}) => {
  const isDeep = expedition.id === "deep";
  const isSnow = expedition.id === "everest" || expedition.id === "arctic";
  const isCold =
    vitals.coreTemp <= 35.6 ||
    expedition.id === "arctic" ||
    expedition.id === "everest";
  const isHot = vitals.coreTemp >= 38.4 || expedition.id === "desert";
  const isHypoxic = vitals.spo2 < 82;

  const defaultY = isDeep ? 58 : 73;
  const cratePos = { x: 46, y: isDeep ? 62 : 74 };
  const checkpointPos = { x: 84, y: isDeep ? 56 : 72 };

  const [imgFailed, setImgFailed] = React.useState(false);
  const [portraitFailed, setPortraitFailed] = React.useState(false);
  const [playerPos, setPlayerPos] = React.useState<{ x: number; y: number }>({
    x: 13,
    y: defaultY,
  });
  const [facing, setFacing] = React.useState<"left" | "right">("right");
  const [isWalking, setIsWalking] = React.useState(false);
  const [walkPhase, setWalkPhase] = React.useState(0);
  const [activeDirs, setActiveDirs] = React.useState<MoveDir[]>([]);
  const [pickupBanner, setPickupBanner] = React.useState(false);

  const pressedDirsRef = React.useRef<Set<MoveDir>>(new Set());
  const playerPosRef = React.useRef(playerPos);
  playerPosRef.current = playerPos;

  const checkpointTriggeredRef = React.useRef(false);
  const crateTriggeredRef = React.useRef(false);

  const controlsEnabledRef = React.useRef(controlsEnabled);
  controlsEnabledRef.current = controlsEnabled;
  const hasSupplyCrateRef = React.useRef(hasSupplyCrate);
  hasSupplyCrateRef.current = hasSupplyCrate;
  const onCollectCrateRef = React.useRef(onCollectCrate);
  onCollectCrateRef.current = onCollectCrate;
  const onReachCheckpointRef = React.useRef(onReachCheckpoint);
  onReachCheckpointRef.current = onReachCheckpoint;
  const onOpenOptionsRef = React.useRef(onOpenOptions);
  onOpenOptionsRef.current = onOpenOptions;

  const sceneImage = getStageSceneImage(expedition.id, stageIndex);

  React.useEffect(() => {
    setImgFailed(false);
  }, [sceneImage]);

  React.useEffect(() => {
    setPortraitFailed(false);
  }, [character.portraitPath]);

  // Reset character at start of each stage
  React.useEffect(() => {
    const startPos = { x: 13, y: isDeep ? 58 : 73 };
    setPlayerPos(startPos);
    playerPosRef.current = startPos;
    setFacing("right");
    checkpointTriggeredRef.current = false;
    crateTriggeredRef.current = false;
    pressedDirsRef.current.clear();
    setActiveDirs([]);
  }, [stageIndex, expedition.id, isDeep]);

  // Clear pressed keys when modal opens
  React.useEffect(() => {
    if (!controlsEnabled) {
      pressedDirsRef.current.clear();
      setActiveDirs([]);
      setIsWalking(false);
    }
  }, [controlsEnabled]);

  const setDirState = React.useCallback((dir: MoveDir, active: boolean) => {
    if (active) {
      pressedDirsRef.current.add(dir);
    } else {
      pressedDirsRef.current.delete(dir);
    }
    setActiveDirs(Array.from(pressedDirsRef.current));
  }, []);

  // Keyboard listener (Arrow keys / WASD + Enter/Space/E to open options)
  React.useEffect(() => {
    const mapKeyToDir = (key: string): MoveDir | null => {
      switch (key) {
        case "ArrowLeft":
        case "a":
        case "A":
          return "left";
        case "ArrowRight":
        case "d":
        case "D":
          return "right";
        case "ArrowUp":
        case "w":
        case "W":
          return "up";
        case "ArrowDown":
        case "s":
        case "S":
          return "down";
        default:
          return null;
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (!controlsEnabledRef.current) return;

      if (e.key === "Enter" || e.key === " " || e.key === "e" || e.key === "E") {
        e.preventDefault();
        onOpenOptionsRef.current();
        return;
      }

      const dir = mapKeyToDir(e.key);
      if (dir) {
        e.preventDefault();
        setDirState(dir, true);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const dir = mapKeyToDir(e.key);
      if (dir) {
        setDirState(dir, false);
      }
    };

    const handleBlur = () => {
      pressedDirsRef.current.clear();
      setActiveDirs([]);
      setIsWalking(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", handleBlur);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
    };
  }, [setDirState]);

  // 60fps movement & collision loop
  React.useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const dirs = pressedDirsRef.current;
      if (controlsEnabledRef.current && dirs.size > 0) {
        let dx = 0;
        let dy = 0;
        if (dirs.has("left")) dx -= 1;
        if (dirs.has("right")) dx += 1;
        if (dirs.has("up")) dy -= 1;
        if (dirs.has("down")) dy += 1;

        if (dx !== 0 || dy !== 0) {
          const speedX = 28; // % width per second
          const speedY = isDeep ? 22 : 14;
          const minY = isDeep ? 30 : 58;
          const maxY = isDeep ? 80 : 82;

          const nextX = Math.max(
            6,
            Math.min(91, playerPosRef.current.x + dx * speedX * dt)
          );
          const nextY = Math.max(
            minY,
            Math.min(maxY, playerPosRef.current.y + dy * speedY * dt)
          );

          if (dx < 0) setFacing("left");
          if (dx > 0) setFacing("right");

          const updated = { x: nextX, y: nextY };
          playerPosRef.current = updated;
          setPlayerPos(updated);
          setIsWalking(true);
          setWalkPhase((prev) => prev + dt * 11);

          // Check Supply Crate pickup
          if (hasSupplyCrateRef.current && !crateTriggeredRef.current) {
            const distCrate = Math.hypot(
              nextX - cratePos.x,
              (nextY - cratePos.y) * 1.15
            );
            if (distCrate < 8) {
              crateTriggeredRef.current = true;
              setPickupBanner(true);
              setTimeout(() => setPickupBanner(false), 2400);
              onCollectCrateRef.current();
            }
          }

          // Check Checkpoint trigger
          const distCheckpoint = Math.hypot(
            nextX - checkpointPos.x,
            (nextY - checkpointPos.y) * 1.15
          );
          if (distCheckpoint < 8 && !checkpointTriggeredRef.current) {
            checkpointTriggeredRef.current = true;
            pressedDirsRef.current.clear();
            setActiveDirs([]);
            setIsWalking(false);
            onReachCheckpointRef.current();
          } else if (distCheckpoint > 12) {
            checkpointTriggeredRef.current = false;
          }
        }
      } else {
        setIsWalking(false);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isDeep, cratePos.x, cratePos.y, checkpointPos.x, checkpointPos.y]);

  const conditionPct = computeOverallConditionPct(vitals);
  const progressPct = Math.round(
    (stageIndex / Math.max(1, totalStages - 1)) * 100
  );

  const dayNumber = Math.floor(elapsedHours / 24) + 1;
  const hourOfDay = Math.floor((8 + elapsedHours) % 24);
  const mins = Math.round(((8 + elapsedHours) % 1) * 60);
  const formattedClock = `Day ${dayNumber} · ${String(hourOfDay).padStart(
    2,
    "0"
  )}:${String(mins).padStart(2, "0")}`;

  const conditionColor =
    conditionPct < 45
      ? "bg-rose-500"
      : conditionPct < 72
      ? "bg-amber-400"
      : "bg-emerald-400";

  // Subtle horizontal parallax shift as player walks across the HD image
  const cameraPanPct = ((playerPos.x - 50) / 50) * 3.5;

  // Limb stride angles when walking
  const strideAngle = isWalking ? Math.sin(walkPhase) * 26 : 0;
  const armAngle = isWalking ? -Math.sin(walkPhase) * 22 : 0;
  const bodyBob = isWalking ? Math.abs(Math.sin(walkPhase)) * 3 : 0;

  return (
    <section
      aria-label="Playable HD Expedition Viewport"
      className="relative overflow-hidden rounded-xl border border-white/15 bg-[#070A0F] shadow-2xl select-none"
    >
      {/* Top Expedition HUD Bar */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#070A0F]/90 backdrop-blur-md px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
          <span className="inline-flex items-center gap-1.5 text-cyan-300 font-semibold">
            <Clock className="h-3.5 w-3.5" />
            {formattedClock}
          </span>
          <span className="text-slate-600" aria-hidden="true">|</span>
          <span className="inline-flex items-center gap-1.5 text-slate-200 font-medium">
            <MapPin className="h-3.5 w-3.5 text-amber-400" />
            {expedition.scenarios[Math.min(stageIndex, totalStages - 1)]?.title}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline text-[11px] font-mono text-slate-400">
            Keys: Arrow / WASD · Enter for Options
          </span>
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? "Mute quest sounds" : "Enable quest sounds"}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:bg-white/10 transition-colors"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="h-3.5 w-3.5 text-cyan-400" />
                <span>Audio</span>
              </>
            ) : (
              <>
                <VolumeX className="h-3.5 w-3.5 text-slate-500" />
                <span>Muted</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Playable HD Graphics Stage */}
      <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden bg-slate-950">
        {!imgFailed ? (
          <img
            key={sceneImage}
            src={sceneImage}
            alt={`${expedition.title} Stage ${stageIndex + 1}`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            style={{
              transform: `scale(1.08) translateX(${-cameraPanPct}%)`,
            }}
            className={`h-full w-full object-cover transition-transform duration-150 ease-out ${
              isMoving ? "brightness-110" : ""
            }`}
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-slate-900 via-[#0C1424] to-slate-950" />
        )}

        {/* Scrims for readability */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070A0F]/95 via-transparent to-[#070A0F]/35" />

        {/* Diegetic Physiological Screen Vignettes */}
        {isCold && (
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-500"
            style={{ boxShadow: "inset 0 0 70px rgba(125, 211, 252, 0.35)" }}
          />
        )}
        {isHot && (
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-500"
            style={{ boxShadow: "inset 0 0 70px rgba(245, 158, 11, 0.38)" }}
          />
        )}
        {isHypoxic && (
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-500"
            style={{ boxShadow: "inset 0 0 90px rgba(244, 63, 94, 0.45)" }}
          />
        )}

        {/* Atmospheric Weather Particles */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {isSnow &&
            Array.from({ length: 14 }).map((_, i) => (
              <span
                key={i}
                className="animate-weather-snow absolute rounded-full bg-white/70"
                style={{
                  width: `${(i % 3) + 2}px`,
                  height: `${(i % 3) + 2}px`,
                  left: `${(i * 7.8) % 100}%`,
                  top: `-${(i * 6) % 25}%`,
                  animationDelay: `${(i * 0.4) % 4}s`,
                  animationDuration: `${4 + (i % 3)}s`,
                }}
              />
            ))}
          {isDeep &&
            Array.from({ length: 12 }).map((_, i) => (
              <span
                key={i}
                className="animate-bubble-rise absolute rounded-full border border-cyan-200/55 bg-cyan-300/20"
                style={{
                  width: `${(i % 3) + 4}px`,
                  height: `${(i % 3) + 4}px`,
                  left: `${(i * 8.4) % 100}%`,
                  bottom: `-8%`,
                  animationDelay: `${(i * 0.5) % 4.5}s`,
                  animationDuration: `${4.5 + (i % 3)}s`,
                }}
              />
            ))}
        </div>

        {/* Trail Path Guide Line */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
        >
          <path
            d={`M 13 ${defaultY + 4} Q 48 ${defaultY - 2} 84 ${checkpointPos.y + 4}`}
            fill="none"
            stroke="#38BDF8"
            strokeWidth="0.6"
            strokeDasharray="1.5 1.5"
          />
        </svg>

        {/* World Object 1: Scavengeable Supply Crate on the Trail */}
        {hasSupplyCrate && (
          <button
            type="button"
            onClick={() => {
              if (!crateTriggeredRef.current) {
                crateTriggeredRef.current = true;
                setPickupBanner(true);
                setTimeout(() => setPickupBanner(false), 2400);
                onCollectCrate();
              }
            }}
            style={{
              left: `${cratePos.x}%`,
              top: `${cratePos.y}%`,
              transform: "translate(-50%, -65%)",
            }}
            className="absolute z-10 flex flex-col items-center group focus:outline-none"
            title="Walk here to pick up supplies"
          >
            <div
              className={`rounded-lg border px-2 py-0.5 text-[10px] font-mono font-semibold mb-1 shadow-lg whitespace-nowrap ${
                hasEmptySupply
                  ? "border-emerald-400 bg-emerald-500/90 text-slate-950"
                  : "border-amber-300/60 bg-[#070A0F]/90 text-amber-200"
              }`}
            >
              {hasEmptySupply ? "Needed Supply Crate!" : "Trail Supply"}
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-emerald-400/80 bg-[#0A141E]/90 text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.5)] group-hover:scale-110 transition-transform">
              <Package className="h-5 w-5" />
            </div>
          </button>
        )}

        {/* World Object 2: Stage Checkpoint / Encounter Marker */}
        <button
          type="button"
          onClick={onOpenOptions}
          style={{
            left: `${checkpointPos.x}%`,
            top: `${checkpointPos.y}%`,
            transform: "translate(-50%, -65%)",
          }}
          className="absolute z-10 flex flex-col items-center group focus:outline-none"
          title="Walk here or click to open Survival Options"
        >
          <div className="rounded-lg border border-cyan-300/70 bg-[#070A0F]/90 px-2.5 py-0.5 text-[10px] font-mono font-semibold text-cyan-200 mb-1 shadow-lg whitespace-nowrap">
            Checkpoint · Options
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-cyan-400 bg-cyan-500/25 text-cyan-200 shadow-[0_0_26px_rgba(34,211,238,0.6)] group-hover:scale-110 transition-transform">
            <Flag className="h-5 w-5" />
          </div>
          <div className="mt-1 h-2 w-10 rounded-full bg-cyan-400/35 blur-[2px]" />
        </button>

        {/* Playable Articulated Character on the HD Stage */}
        <div
          style={{
            left: `${playerPos.x}%`,
            top: `${playerPos.y}%`,
            transform: `translate(-50%, -82%)`,
          }}
          className="pointer-events-none absolute z-20 flex flex-col items-center"
        >
          {/* Floating Pickup Celebration */}
          {pickupBanner && (
            <div className="mb-1 inline-flex items-center gap-1 rounded-md border border-emerald-400 bg-emerald-500/95 px-2.5 py-0.5 text-[11px] font-bold text-slate-950 shadow-lg whitespace-nowrap">
              <Sparkles className="h-3 w-3" />
              <span>+1 Supply Found!</span>
            </div>
          )}

          {/* Character Nameplate + Condition Mini Badge */}
          <div className="mb-1 flex items-center gap-1.5 rounded-md border border-white/20 bg-[#070A0F]/90 px-2 py-0.5 text-[10px] font-mono text-white shadow-md whitespace-nowrap">
            <span className="font-bold">{character.name.split(" ")[0]}</span>
            <span className="text-slate-500">·</span>
            <span
              className={
                conditionPct < 45
                  ? "text-rose-400"
                  : conditionPct < 72
                  ? "text-amber-300"
                  : "text-emerald-400"
              }
            >
              {conditionPct}%
            </span>
          </div>

          {/* Animated Explorer Character Graphic */}
          <div
            style={{
              transform: `translateY(${-bodyBob}px) scaleX(${
                facing === "left" ? -1 : 1
              })`,
            }}
            className="relative"
          >
            {/* Flashlight / Headlamp Glow Cone */}
            {(isDeep || expedition.id === "ultramarathon" || stageIndex >= 3) && (
              <div
                className="pointer-events-none absolute left-8 top-4 h-12 w-24 opacity-45"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(253,224,71,0.7) 0%, rgba(253,224,71,0) 100%)",
                  clipPath: "polygon(0 40%, 100% 0, 100% 100%, 0 60%)",
                }}
              />
            )}

            <svg
              viewBox="0 0 64 88"
              className="h-20 w-16 sm:h-24 sm:w-20 drop-shadow-[0_6px_12px_rgba(0,0,0,0.85)]"
            >
              {/* Ground Contact Shadow */}
              <ellipse cx="32" cy="83" rx="15" ry="4" fill="rgba(0,0,0,0.55)" />

              {/* Backpack / Oxygen Cylinder */}
              <rect
                x="14"
                y="31"
                width="11"
                height="24"
                rx="4"
                fill={
                  isDeep || expedition.id === "everest" ? "#38BDF8" : "#475569"
                }
                stroke="#0F172A"
                strokeWidth="2"
              />

              {/* Back Leg */}
              <g transform={`rotate(${-strideAngle} 31 55)`}>
                <rect
                  x="27"
                  y="54"
                  width="7"
                  height="22"
                  rx="3.5"
                  fill="#1E293B"
                  stroke="#0F172A"
                  strokeWidth="1.5"
                />
                <rect
                  x="26"
                  y="73"
                  width={isDeep ? "13" : "10"}
                  height="6"
                  rx="2.5"
                  fill={isDeep ? "#0EA5E9" : "#0F172A"}
                />
              </g>

              {/* Front Leg */}
              <g transform={`rotate(${strideAngle} 33 55)`}>
                <rect
                  x="30"
                  y="54"
                  width="7.5"
                  height="22"
                  rx="3.5"
                  fill="#334155"
                  stroke="#0F172A"
                  strokeWidth="1.5"
                />
                <rect
                  x="29"
                  y="73"
                  width={isDeep ? "14" : "11"}
                  height="6"
                  rx="2.5"
                  fill={isDeep ? "#38BDF8" : "#111827"}
                />
              </g>

              {/* Back Arm */}
              <g transform={`rotate(${-armAngle} 32 34)`}>
                <rect
                  x="27"
                  y="33"
                  width="6.5"
                  height="19"
                  rx="3"
                  fill={character.suitColor}
                  opacity="0.85"
                />
              </g>

              {/* Torso / Expedition Jacket */}
              <rect
                x="23"
                y="29"
                width="18"
                height="28"
                rx="6"
                fill={character.suitColor}
                stroke="#0F172A"
                strokeWidth="2"
              />
              {/* Accent Trim Strip */}
              <rect
                x="24"
                y="37"
                width="16"
                height="3.5"
                rx="1.5"
                fill={character.accentColor}
              />

              {/* Head + Expedition Gear */}
              <circle
                cx="33"
                cy="18"
                r="10"
                fill={character.skinTone}
                stroke="#0F172A"
                strokeWidth="2"
              />
              {/* Hair / Hood */}
              {isSnow ? (
                <path
                  d="M22,19 A11,11 0 0,1 44,18 L42,10 L24,10 Z"
                  fill={character.suitColor}
                  stroke="#0F172A"
                  strokeWidth="1.5"
                />
              ) : (
                <path
                  d="M23,16 A10,10 0 0,1 43,15 Q33,10 23,16 Z"
                  fill={character.hairColor}
                />
              )}

              {/* Goggles / Dive Mask / Glasses */}
              {(isSnow || isDeep) && (
                <rect
                  x="33"
                  y="14"
                  width="10"
                  height="5"
                  rx="2"
                  fill="#38BDF8"
                  stroke="#0F172A"
                  strokeWidth="1.5"
                />
              )}

              {/* Front Arm */}
              <g transform={`rotate(${armAngle} 32 34)`}>
                <rect
                  x="31"
                  y="33"
                  width="6.5"
                  height="19"
                  rx="3"
                  fill={character.suitColor}
                  stroke="#0F172A"
                  strokeWidth="1.5"
                />
                <circle cx="34.5" cy="52" r="3" fill={character.skinTone} />
              </g>
            </svg>
          </div>
        </div>

        {/* Bottom HUD Overlay: Explorer Card (Left) + Interactive Keypad & Options (Right) */}
        <div className="absolute bottom-3 left-3 right-3 z-30 flex flex-wrap items-end justify-between gap-3 pointer-events-none">
          {/* Bottom-Left Explorer Portrait + Trail Progress */}
          <div className="pointer-events-auto flex items-center gap-3 rounded-xl border border-white/15 bg-[#070A0F]/88 backdrop-blur-md p-2.5 max-w-sm">
            {!portraitFailed ? (
              <img
                src={resolveAssetUrl(character.portraitPath)}
                alt={character.name}
                referrerPolicy="no-referrer"
                onError={() => setPortraitFailed(true)}
                className="h-12 w-12 sm:h-14 sm:w-14 rounded-lg object-cover border border-white/20 shrink-0"
              />
            ) : (
              <div
                className="h-12 w-12 rounded-lg border border-white/20 shrink-0 flex items-center justify-center font-display text-xl font-bold text-white"
                style={{ backgroundColor: character.suitColor }}
              >
                {character.name[0]}
              </div>
            )}

            <div className="min-w-[155px] flex-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-white truncate">
                  {character.name}
                </span>
                <span className="font-mono text-cyan-300 tabular-nums">
                  {progressPct}% Route
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className={`h-full transition-all duration-300 ${conditionColor}`}
                  style={{ width: `${Math.max(4, conditionPct)}%` }}
                />
              </div>
              <div className="mt-1.5 flex items-center gap-1">
                {Array.from({ length: totalStages }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 flex-1 rounded-full ${
                      i === stageIndex
                        ? "bg-amber-400"
                        : i < stageIndex
                        ? "bg-cyan-400"
                        : "bg-white/15"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Bottom-Right On-Screen Movement Keypad + Survival Options Button */}
          <div className="pointer-events-auto flex items-end gap-2.5 rounded-xl border border-white/15 bg-[#070A0F]/90 backdrop-blur-md p-2.5 shadow-xl">
            <div className="grid grid-cols-3 gap-1">
              <div />
              <button
                type="button"
                aria-label="Move Up"
                onPointerDown={() => setDirState("up", true)}
                onPointerUp={() => setDirState("up", false)}
                onPointerLeave={() => setDirState("up", false)}
                onPointerCancel={() => setDirState("up", false)}
                className={`flex h-9 w-9 items-center justify-center rounded-lg border text-slate-200 transition-colors ${
                  activeDirs.includes("up")
                    ? "border-cyan-400 bg-cyan-500 text-slate-950"
                    : "border-white/15 bg-white/5 hover:bg-white/15"
                }`}
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <div />

              <button
                type="button"
                aria-label="Move Left"
                onPointerDown={() => setDirState("left", true)}
                onPointerUp={() => setDirState("left", false)}
                onPointerLeave={() => setDirState("left", false)}
                onPointerCancel={() => setDirState("left", false)}
                className={`flex h-9 w-9 items-center justify-center rounded-lg border text-slate-200 transition-colors ${
                  activeDirs.includes("left")
                    ? "border-cyan-400 bg-cyan-500 text-slate-950"
                    : "border-white/15 bg-white/5 hover:bg-white/15"
                }`}
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Move Down"
                onPointerDown={() => setDirState("down", true)}
                onPointerUp={() => setDirState("down", false)}
                onPointerLeave={() => setDirState("down", false)}
                onPointerCancel={() => setDirState("down", false)}
                className={`flex h-9 w-9 items-center justify-center rounded-lg border text-slate-200 transition-colors ${
                  activeDirs.includes("down")
                    ? "border-cyan-400 bg-cyan-500 text-slate-950"
                    : "border-white/15 bg-white/5 hover:bg-white/15"
                }`}
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Move Right"
                onPointerDown={() => setDirState("right", true)}
                onPointerUp={() => setDirState("right", false)}
                onPointerLeave={() => setDirState("right", false)}
                onPointerCancel={() => setDirState("right", false)}
                className={`flex h-9 w-9 items-center justify-center rounded-lg border text-slate-200 transition-colors ${
                  activeDirs.includes("right")
                    ? "border-cyan-400 bg-cyan-500 text-slate-950"
                    : "border-white/15 bg-white/5 hover:bg-white/15"
                }`}
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenOptions}
              className="flex flex-col items-center justify-center gap-1 h-[76px] px-3.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs transition-colors"
            >
              <ListChecks className="h-4 w-4" />
              <span>Options</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
