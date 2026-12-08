import React from "react";
import { Award, CheckCircle2, Lock, Trash2, Trophy } from "lucide-react";
import { ACHIEVEMENTS } from "../data/referenceLibrary";
import { EXPEDITIONS } from "../data/expeditions";
import { DIFFICULTY_CONFIG } from "../engine/physiology";
import type { DifficultyId, ExpeditionId, LeaderboardEntry } from "../types/game";

interface LeaderboardViewProps {
  entries: LeaderboardEntry[];
  unlockedAchievements: string[];
  onClearLeaderboard: () => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  entries,
  unlockedAchievements,
  onClearLeaderboard,
}) => {
  const [filterExp, setFilterExp] = React.useState<"all" | ExpeditionId>("all");
  const [filterDiff, setFilterDiff] = React.useState<"all" | DifficultyId>("all");
  const [confirmClear, setConfirmClear] = React.useState(false);

  const filtered = entries.filter((e) => {
    const okExp = filterExp === "all" || e.expeditionId === filterExp;
    const okDiff = filterDiff === "all" || e.difficulty === filterDiff;
    return okExp && okDiff;
  });

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 space-y-8">
      {/* Leaderboard Section */}
      <section className="rounded-xl border border-white/12 bg-[#0B101A]/90 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4 mb-5">
          <div>
            <h1 className="font-display text-4xl font-bold tracking-wide text-white flex items-center gap-3">
              <Trophy className="h-8 w-8 text-amber-400" />
              <span>Local Expedition Leaderboard</span>
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Scores combine Survival margin and Physiology Knowledge accuracy, persisted locally in your browser.
            </p>
          </div>

          {entries.length > 0 && (
            <div>
              {confirmClear ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClearLeaderboard();
                      setConfirmClear(false);
                    }}
                    className="rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-400"
                  >
                    Confirm Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-300"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/5"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Reset Scores</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4 mb-5">
          <div className="flex items-center gap-2 text-xs">
            <label htmlFor="lb-exp" className="text-slate-400">
              Expedition
            </label>
            <select
              id="lb-exp"
              value={filterExp}
              onChange={(e) => setFilterExp(e.target.value as "all" | ExpeditionId)}
              className="rounded-lg border border-white/15 bg-[#070A0F] px-3 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
            >
              <option value="all">All Expeditions</option>
              {EXPEDITIONS.map((exp) => (
                <option key={exp.id} value={exp.id}>
                  {exp.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <label htmlFor="lb-diff" className="text-slate-400">
              Difficulty
            </label>
            <select
              id="lb-diff"
              value={filterDiff}
              onChange={(e) => setFilterDiff(e.target.value as "all" | DifficultyId)}
              className="rounded-lg border border-white/15 bg-[#070A0F] px-3 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
            >
              <option value="all">All Difficulties</option>
              {(["explorer", "expedition", "physiologist"] as DifficultyId[]).map((d) => (
                <option key={d} value={d}>
                  {DIFFICULTY_CONFIG[d].label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-lg border border-white/10 bg-[#070A0F]/60 py-10 text-center text-sm text-slate-400">
            No expedition logs match the current filter. Complete an expedition to record your score.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono tabular-nums">
              <thead>
                <tr className="border-b border-white/10 text-slate-400">
                  <th className="py-2.5 pr-4">Rank</th>
                  <th className="py-2.5 pr-4">Explorer</th>
                  <th className="py-2.5 pr-4">Expedition</th>
                  <th className="py-2.5 pr-4">Difficulty</th>
                  <th className="py-2.5 pr-4">Outcome</th>
                  <th className="py-2.5 pr-4">Survival</th>
                  <th className="py-2.5 pr-4">Physiology</th>
                  <th className="py-2.5">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8 text-slate-200">
                {filtered.map((entry, idx) => (
                  <tr key={entry.id}>
                    <td className="py-3 pr-4 text-slate-400">#{idx + 1}</td>
                    <td className="py-3 pr-4 font-sans text-sm font-medium text-white">
                      {entry.playerName}
                    </td>
                    <td className="py-3 pr-4 font-sans text-slate-300">
                      {entry.expeditionTitle}
                    </td>
                    <td className="py-3 pr-4">{DIFFICULTY_CONFIG[entry.difficulty].label}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={
                          entry.survived ? "text-emerald-400" : "text-rose-400"
                        }
                      >
                        {entry.outcomeType === "optimal_mastery"
                          ? "Optimal Mastery"
                          : entry.outcomeType === "tactical_retreat"
                          ? "Tactical Retreat"
                          : entry.survived
                          ? "Survived"
                          : "Collapsed"}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-cyan-300">{entry.survivalScore}</td>
                    <td className="py-3 pr-4 text-emerald-300">{entry.physiologyScore}</td>
                    <td className="py-3 font-bold text-white">{entry.totalScore}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Achievements Showcase */}
      <section className="rounded-xl border border-white/12 bg-[#0B101A]/90 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4 mb-5">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-wide text-white flex items-center gap-2.5">
              <Award className="h-7 w-7 text-cyan-400" />
              <span>Physiological Achievements</span>
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {unlockedAchievements.length} of {ACHIEVEMENTS.length} commendations unlocked
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = unlockedAchievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`rounded-xl border p-4 transition-colors ${
                  unlocked
                    ? "border-emerald-400/35 bg-emerald-500/10"
                    : "border-white/10 bg-[#070A0F]/60 opacity-75"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-sm font-semibold text-white">{ach.title}</h3>
                  {unlocked ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  ) : (
                    <Lock className="h-4 w-4 text-slate-500 shrink-0" />
                  )}
                </div>
                <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                  {ach.description}
                </p>
                <div className="mt-3 pt-2 border-t border-white/10 text-[11px] font-mono text-slate-400">
                  {ach.criteriaText}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
