import React from "react";
import {
  Award,
  CheckCircle2,
  Compass,
  RotateCcw,
  ShieldAlert,
  TrendingUp,
  Trophy,
  XCircle,
} from "lucide-react";
import type {
  DecisionLogEntry,
  DifficultyId,
  EndingSummary,
  Expedition,
  PhysiologyHistoryPoint,
} from "../types/game";
import { ACHIEVEMENTS } from "../data/referenceLibrary";
import { DIFFICULTY_CONFIG } from "../engine/physiology";

interface ExpeditionReportViewProps {
  playerName: string;
  difficulty: DifficultyId;
  expedition: Expedition;
  summary: EndingSummary;
  history: PhysiologyHistoryPoint[];
  decisionLog: DecisionLogEntry[];
  onReplay: () => void;
  onChooseNew: () => void;
  onViewLeaderboard: () => void;
}

type VitalChartKey = "spo2" | "hr" | "coreTemp" | "hydration" | "glycogen" | "fatigue";

const VITAL_SERIES_META: Record<
  VitalChartKey,
  { label: string; unit: string; color: string; min: number; max: number }
> = {
  spo2: { label: "Blood Oxygen", unit: "%", color: "#06B6D4", min: 55, max: 100 },
  hr: { label: "Heart Rate", unit: "bpm", color: "#F43F5E", min: 40, max: 195 },
  coreTemp: { label: "Body Temp", unit: "C", color: "#F59E0B", min: 30, max: 42 },
  hydration: { label: "Body Water", unit: "%", color: "#38BDF8", min: 45, max: 100 },
  glycogen: { label: "Stored Energy", unit: "%", color: "#10B981", min: 0, max: 100 },
  fatigue: { label: "Tiredness", unit: "%", color: "#A855F7", min: 0, max: 100 },
};

const VitalTimelineChart: React.FC<{ history: PhysiologyHistoryPoint[] }> = ({
  history,
}) => {
  const [activeKeys, setActiveKeys] = React.useState<VitalChartKey[]>([
    "spo2",
    "hydration",
    "glycogen",
    "hr",
  ]);
  const [hoverIdx, setHoverIdx] = React.useState<number | null>(null);

  const toggleKey = (key: VitalChartKey) => {
    setActiveKeys((prev) =>
      prev.includes(key)
        ? prev.length > 1
          ? prev.filter((k) => k !== key)
          : prev
        : [...prev, key]
    );
  };

  const width = 760;
  const height = 270;
  const padL = 44;
  const padR = 20;
  const padT = 20;
  const padB = 42;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const pointsCount = Math.max(2, history.length);
  const xForIndex = (i: number) =>
    padL + (history.length <= 1 ? 0 : (i / (pointsCount - 1)) * plotW);

  const yForNormalized = (val: number, min: number, max: number) => {
    const norm = Math.max(0, Math.min(1, (val - min) / (max - min)));
    return padT + (1 - norm) * plotH;
  };

  const activePoint =
    hoverIdx !== null && history[hoverIdx]
      ? history[hoverIdx]
      : history[history.length - 1];

  return (
    <div className="rounded-xl border border-white/12 bg-[#0B101A]/90 p-5">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div>
          <h3 className="font-display text-2xl font-bold tracking-wide text-white">
            Physiological Timeline Graph
          </h3>
          <p className="text-xs text-slate-400">
            Normalized 0–100% scale across vital physiological boundaries · Hover points for exact readings
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(VITAL_SERIES_META) as VitalChartKey[]).map((key) => {
            const meta = VITAL_SERIES_META[key];
            const active = activeKeys.includes(key);
            return (
              <button
                key={key}
                type="button"
                onClick={() => toggleKey(key)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-mono transition-colors ${
                  active
                    ? "border-white/25 bg-white/10 text-white"
                    : "border-white/10 bg-transparent text-slate-500 hover:text-slate-300"
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: active ? meta.color : "#475569" }}
                />
                {meta.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[540px] h-auto select-none cursor-crosshair"
          onMouseLeave={() => setHoverIdx(null)}
        >
          {/* Horizontal grid lines */}
          {[0, 25, 50, 75, 100].map((pct) => {
            const y = padT + (1 - pct / 100) * plotH;
            return (
              <g key={pct}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  stroke="rgba(148,163,184,0.12)"
                  strokeDasharray="3 3"
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[10px] font-mono"
                >
                  {pct}%
                </text>
              </g>
            );
          })}

          {/* Series Polylines */}
          {activeKeys.map((key) => {
            const meta = VITAL_SERIES_META[key];
            const pathD = history
              .map((pt, idx) => {
                const val = pt.vitals[key];
                const x = xForIndex(idx);
                const y = yForNormalized(val, meta.min, meta.max);
                return `${idx === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
              })
              .join(" ");

            return (
              <g key={key}>
                <path
                  d={pathD}
                  fill="none"
                  stroke={meta.color}
                  strokeWidth={2.25}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                {history.map((pt, idx) => {
                  const x = xForIndex(idx);
                  const y = yForNormalized(pt.vitals[key], meta.min, meta.max);
                  return (
                    <circle
                      key={`${key}_${idx}`}
                      cx={x}
                      cy={y}
                      r={hoverIdx === idx ? 4.5 : 3}
                      fill={meta.color}
                      stroke="#070A0F"
                      strokeWidth={1.5}
                    />
                  );
                })}
              </g>
            );
          })}

          {/* Crosshair vertical line */}
          {hoverIdx !== null && history[hoverIdx] && (
            <line
              x1={xForIndex(hoverIdx)}
              y1={padT}
              x2={xForIndex(hoverIdx)}
              y2={padT + plotH}
              stroke="rgba(226,232,240,0.4)"
              strokeWidth={1}
            />
          )}

          {/* X-Axis Labels & Invisible Hover Hit Columns */}
          {history.map((pt, idx) => {
            const x = xForIndex(idx);
            const colW = plotW / Math.max(1, history.length);
            return (
              <g key={idx}>
                <text
                  x={x}
                  y={height - 14}
                  textAnchor="middle"
                  className="fill-slate-400 text-[10px] font-mono"
                >
                  {pt.stageLabel}
                </text>
                <rect
                  x={x - colW / 2}
                  y={padT}
                  width={colW}
                  height={plotH}
                  fill="transparent"
                  onMouseEnter={() => setHoverIdx(idx)}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected / Hovered Snapshot Strip */}
      {activePoint && (
        <div className="mt-3 rounded-lg border border-white/10 bg-[#070A0F]/80 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs font-mono tabular-nums">
          <div className="text-slate-300 font-semibold">
            {activePoint.stageLabel}: <span className="text-cyan-400">{activePoint.eventTitle}</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-slate-300">
            <span>HR {Math.round(activePoint.vitals.hr)} bpm</span>
            <span>
              BP {Math.round(activePoint.vitals.sbp)}/{Math.round(activePoint.vitals.dbp)}
            </span>
            <span>SpO2 {activePoint.vitals.spo2.toFixed(1)}%</span>
            <span>Temp {activePoint.vitals.coreTemp.toFixed(1)} C</span>
            <span>Hydration {Math.round(activePoint.vitals.hydration)}%</span>
            <span>Glycogen {Math.round(activePoint.vitals.glycogen)}%</span>
          </div>
        </div>
      )}
    </div>
  );
};

export const ExpeditionReportView: React.FC<ExpeditionReportViewProps> = ({
  playerName,
  difficulty,
  expedition,
  summary,
  history,
  decisionLog,
  onReplay,
  onChooseNew,
  onViewLeaderboard,
}) => {
  const unlockedAchievementObjs = ACHIEVEMENTS.filter((a) =>
    summary.newlyUnlockedAchievements.includes(a.id)
  );

  const outcomeTone =
    summary.outcomeType === "optimal_mastery"
      ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-300"
      : summary.outcomeType === "tactical_retreat"
      ? "border-cyan-400/40 bg-cyan-500/10 text-cyan-300"
      : summary.outcomeType === "survived_strained"
      ? "border-amber-400/40 bg-amber-500/10 text-amber-300"
      : "border-rose-400/40 bg-rose-500/10 text-rose-300";

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 space-y-6">
      {/* Outcome Header */}
      <section className={`rounded-xl border p-6 sm:p-8 ${outcomeTone}`}>
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono uppercase tracking-wider mb-2">
              <span>{expedition.title}</span>
              <span aria-hidden="true">·</span>
              <span>{playerName}</span>
              <span aria-hidden="true">·</span>
              <span>{DIFFICULTY_CONFIG[difficulty].label}</span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-wide text-white flex items-center gap-3">
              {summary.survived ? (
                <CheckCircle2 className="h-9 w-9 shrink-0" />
              ) : (
                <XCircle className="h-9 w-9 shrink-0" />
              )}
              <span>{summary.headline}</span>
            </h1>
            <p className="mt-3 text-base text-slate-200 leading-relaxed">
              {summary.subheadline}
            </p>
            {summary.collapseCause && (
              <p className="mt-3 rounded-lg border border-rose-400/30 bg-[#070A0F]/60 px-4 py-2.5 text-sm font-mono text-rose-200">
                Cause of Collapse: {summary.collapseCause}
              </p>
            )}
          </div>

          {/* Final Scores */}
          <div className="rounded-xl border border-white/15 bg-[#070A0F]/80 p-5 min-w-[240px]">
            <div className="text-xs font-mono text-slate-400 uppercase">Total Expedition Score</div>
            <div className="mt-1 font-mono text-4xl font-bold text-white tabular-nums">
              {summary.totalScore}
            </div>
            <div className="mt-3 pt-3 border-t border-white/10 space-y-1 text-xs font-mono tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate-400">Survival Score</span>
                <span className="text-cyan-300">{summary.finalSurvivalScore}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Physiology Knowledge</span>
                <span className="text-emerald-300">{summary.finalPhysiologyScore}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Row */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onReplay}
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Replay Expedition</span>
          </button>
          <button
            type="button"
            onClick={onChooseNew}
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/15 transition-colors"
          >
            <Compass className="h-4 w-4" />
            <span>Choose Another Expedition</span>
          </button>
          <button
            type="button"
            onClick={onViewLeaderboard}
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#070A0F]/70 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/10 transition-colors"
          >
            <Trophy className="h-4 w-4 text-amber-400" />
            <span>View Leaderboard</span>
          </button>
        </div>
      </section>

      {/* Newly Unlocked Achievements */}
      {unlockedAchievementObjs.length > 0 && (
        <section className="rounded-xl border border-amber-400/35 bg-amber-500/10 p-5">
          <div className="flex items-center gap-2 text-amber-300 font-semibold text-sm mb-3">
            <Award className="h-4 w-4" />
            <span>Achievements Unlocked This Run</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {unlockedAchievementObjs.map((ach) => (
              <div
                key={ach.id}
                className="rounded-lg border border-amber-300/20 bg-[#070A0F]/70 p-3.5"
              >
                <div className="text-sm font-semibold text-white">{ach.title}</div>
                <p className="mt-1 text-xs text-slate-300">{ach.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Interactive Vital Signs Timeline Chart */}
      <VitalTimelineChart history={history} />

      {/* Best & Worst Decisions + Concepts Mastered / Improvement */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-white/12 bg-[#0B101A]/90 p-5 space-y-4">
          <h3 className="font-display text-2xl font-bold tracking-wide text-white">
            Key Decision Review
          </h3>

          {summary.bestDecision && (
            <div className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 p-4">
              <div className="text-xs font-mono text-emerald-300 uppercase mb-1">
                Best Physiological Decision · Stage {summary.bestDecision.stageNumber}
              </div>
              <div className="text-sm font-semibold text-white">
                {summary.bestDecision.choiceLabel}
              </div>
              <p className="mt-1.5 text-xs text-slate-200 leading-relaxed">
                {summary.bestDecision.insideBodyExplanation}
              </p>
            </div>
          )}

          {summary.worstDecision &&
            summary.worstDecision.choiceId !== summary.bestDecision?.choiceId && (
              <div className="rounded-lg border border-rose-400/30 bg-rose-500/10 p-4">
                <div className="text-xs font-mono text-rose-300 uppercase mb-1">
                  Highest-Risk Decision · Stage {summary.worstDecision.stageNumber}
                </div>
                <div className="text-sm font-semibold text-white">
                  {summary.worstDecision.choiceLabel}
                </div>
                <p className="mt-1.5 text-xs text-slate-200 leading-relaxed">
                  {summary.worstDecision.improvementNote ||
                    summary.worstDecision.insideBodyExplanation}
                </p>
              </div>
            )}
        </div>

        <div className="rounded-xl border border-white/12 bg-[#0B101A]/90 p-5 space-y-5">
          <div>
            <h3 className="font-display text-2xl font-bold tracking-wide text-white flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-emerald-400" />
              <span>Physiological Concepts Mastered</span>
            </h3>
            {summary.conceptsMastered.length > 0 ? (
              <ul className="mt-3 space-y-1.5 text-sm text-emerald-200">
                {summary.conceptsMastered.map((c) => (
                  <li key={c}>• {c}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs text-slate-400">
                Review the Physiology Lab to strengthen core decision trade-offs on your next attempt.
              </p>
            )}
          </div>

          <div className="border-t border-white/10 pt-4">
            <h4 className="text-sm font-semibold text-amber-300">
              Areas for Improvement
            </h4>
            {summary.areasForImprovement.length > 0 ? (
              <ul className="mt-2 space-y-1.5 text-xs text-slate-300 leading-relaxed">
                {summary.areasForImprovement.map((a, i) => (
                  <li key={i}>• {a}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs text-emerald-300">
                Zero suboptimal physiological choices recorded across this expedition.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Stage-by-Stage Timeline Log */}
      <section className="rounded-xl border border-white/12 bg-[#0B101A]/90 p-5">
        <h3 className="font-display text-2xl font-bold tracking-wide text-white mb-4">
          Chronological Physiological Timeline
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono tabular-nums">
            <thead>
              <tr className="border-b border-white/10 text-slate-400">
                <th className="py-2.5 pr-4">Stage</th>
                <th className="py-2.5 pr-4">Decision</th>
                <th className="py-2.5 pr-4">HR</th>
                <th className="py-2.5 pr-4">SpO2</th>
                <th className="py-2.5 pr-4">Core Temp</th>
                <th className="py-2.5 pr-4">Hydration</th>
                <th className="py-2.5 pr-4">Glycogen</th>
                <th className="py-2.5">Concept</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8 text-slate-200">
              {decisionLog.map((d) => (
                <tr key={d.stageNumber}>
                  <td className="py-3 pr-4 text-slate-400">Stage {d.stageNumber}</td>
                  <td className="py-3 pr-4 font-sans text-sm text-white max-w-xs">
                    {d.choiceLabel}
                  </td>
                  <td className="py-3 pr-4">{Math.round(d.vitalsAfter.hr)} bpm</td>
                  <td className="py-3 pr-4">{d.vitalsAfter.spo2.toFixed(1)}%</td>
                  <td className="py-3 pr-4">{d.vitalsAfter.coreTemp.toFixed(1)} C</td>
                  <td className="py-3 pr-4">{Math.round(d.vitalsAfter.hydration)}%</td>
                  <td className="py-3 pr-4">{Math.round(d.vitalsAfter.glycogen)}%</td>
                  <td className="py-3 font-sans text-xs text-cyan-300">
                    {d.conceptTitle}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="flex items-start gap-2.5 text-xs text-slate-400 pt-2">
        <ShieldAlert className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
        <span>
          Educational Simulation Notice: Values in this report use a deterministic pedagogical model of human physiology rather than individualized clinical diagnostics.
        </span>
      </div>
    </div>
  );
};
