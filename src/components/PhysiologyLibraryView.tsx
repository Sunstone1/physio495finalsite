import React from "react";
import { BookOpen, Search, ShieldAlert, Sliders } from "lucide-react";
import {
  EDUCATIONAL_SOURCES,
  PHYSIOLOGY_CONCEPTS,
} from "../data/referenceLibrary";
import { computeBarometricAndPiO2 } from "../engine/physiology";
import type { PhysiologyConcept } from "../types/game";

interface PhysiologyLibraryViewProps {
  initialTab?: "library" | "sources";
}

const SYSTEMS: Array<"All" | PhysiologyConcept["system"]> = [
  "All",
  "Breathing & High Altitude",
  "Heart & Body Fluids",
  "Body Temperature",
  "Energy & Fuel",
  "Deep Water & Pressure",
];

/**
 * Interactive Oxyhemoglobin Dissociation & Altitude PiO2 Simulator (Bohr Effect + Dalton's Law)
 */
const InteractiveBohrAltitudeLab: React.FC = () => {
  const [altitudeM, setAltitudeM] = React.useState(5500);
  const [coreTempC, setCoreTempC] = React.useState(37.0);
  const [arterialPh, setArterialPh] = React.useState(7.4);

  const { barometricMmHg, piO2MmHg } = computeBarometricAndPiO2(altitudeM);
  // Simplified Alveolar Gas Equation assuming mild hypoxic hyperventilation
  const paco2 = Math.max(18, 40 - (altitudeM / 8849) * 20);
  const pao2 = Math.max(22, piO2MmHg - paco2 / 0.85);

  // Bohr P50 shift: higher temp & lower pH shift P50 right
  const p50 = Math.max(
    18,
    26.8 + (coreTempC - 37.0) * 1.6 + (7.4 - arterialPh) * 22
  );
  const n = 2.7;
  const spo2AtAltitude = (100 * Math.pow(pao2, n)) / (Math.pow(pao2, n) + Math.pow(p50, n));

  const svgW = 460;
  const svgH = 220;
  const padL = 42;
  const padR = 16;
  const padT = 16;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const buildCurvePath = (curveP50: number) => {
    const pts: string[] = [];
    for (let po2 = 0; po2 <= 120; po2 += 3) {
      const s = (100 * Math.pow(po2, n)) / (Math.pow(po2, n) + Math.pow(curveP50, n));
      const x = padL + (po2 / 120) * plotW;
      const y = padT + (1 - s / 100) * plotH;
      pts.push(`${po2 === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(" ");
  };

  const markerX = padL + (Math.min(120, pao2) / 120) * plotW;
  const markerY = padT + (1 - spo2AtAltitude / 100) * plotH;

  return (
    <section className="rounded-xl border border-white/12 bg-[#0B101A]/90 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4 mb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase">
            <Sliders className="h-3.5 w-3.5" />
            <span>Interactive Body Science Explorer</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-white mt-1">
            How Altitude &amp; Body Heat Change Blood Oxygen
          </h2>
        </div>
        <div className="text-xs font-mono text-slate-400">
          Bohr Effect: Warmer / Acidic Blood Unloads Oxygen Faster
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 items-center">
        {/* Curve Plot */}
        <div className="lg:col-span-7">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full h-auto rounded-lg border border-white/10 bg-[#070A0F]"
          >
            {[0, 25, 50, 75, 100].map((v) => {
              const y = padT + (1 - v / 100) * plotH;
              return (
                <g key={v}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={svgW - padR}
                    y2={y}
                    stroke="rgba(148,163,184,0.12)"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={padL - 6}
                    y={y + 3}
                    textAnchor="end"
                    className="fill-slate-500 text-[9px] font-mono"
                  >
                    {v}%
                  </text>
                </g>
              );
            })}

            {[0, 30, 60, 90, 120].map((po2) => {
              const x = padL + (po2 / 120) * plotW;
              return (
                <text
                  key={po2}
                  x={x}
                  y={svgH - 12}
                  textAnchor="middle"
                  className="fill-slate-500 text-[9px] font-mono"
                >
                  {po2}
                </text>
              );
            })}

            {/* Reference Normal Curve (P50 = 26.8) */}
            <path
              d={buildCurvePath(26.8)}
              fill="none"
              stroke="rgba(148,163,184,0.35)"
              strokeWidth={1.5}
              strokeDasharray="4 4"
            />

            {/* Active Bohr-Shifted Curve */}
            <path
              d={buildCurvePath(p50)}
              fill="none"
              stroke="#06B6D4"
              strokeWidth={2.5}
            />

            {/* Operating Point */}
            <line
              x1={markerX}
              y1={padT + plotH}
              x2={markerX}
              y2={markerY}
              stroke="rgba(245,158,11,0.5)"
              strokeDasharray="3 3"
            />
            <circle
              cx={markerX}
              cy={markerY}
              r={5.5}
              fill="#F59E0B"
              stroke="#070A0F"
              strokeWidth={2}
            />

            <text
              x={svgW / 2}
              y={svgH - 2}
              textAnchor="middle"
              className="fill-slate-400 text-[9px] font-mono"
            >
              Alveolar / Arterial PO2 (mmHg) · Dashed = Baseline (37 C, pH 7.40)
            </text>
          </svg>
        </div>

        {/* Interactive Sliders & Readouts */}
        <div className="lg:col-span-5 space-y-4">
          <div>
            <div className="flex justify-between text-xs font-mono mb-1">
              <span className="text-slate-300">Altitude</span>
              <span className="text-cyan-400 tabular-nums">{altitudeM} m</span>
            </div>
            <input
              type="range"
              min={0}
              max={8849}
              step={100}
              value={altitudeM}
              onChange={(e) => setAltitudeM(Number(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-mono mb-1">
              <span className="text-slate-300">Core Temperature</span>
              <span className="text-amber-400 tabular-nums">{coreTempC.toFixed(1)} C</span>
            </div>
            <input
              type="range"
              min={32.0}
              max={41.0}
              step={0.1}
              value={coreTempC}
              onChange={(e) => setCoreTempC(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-mono mb-1">
              <span className="text-slate-300">Arterial Blood pH</span>
              <span className="text-emerald-400 tabular-nums">pH {arterialPh.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={7.15}
              max={7.58}
              step={0.01}
              value={arterialPh}
              onChange={(e) => setArterialPh(Number(e.target.value))}
              className="w-full accent-emerald-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10 text-xs font-mono tabular-nums">
            <div className="rounded-lg bg-[#070A0F] border border-white/10 p-2.5">
              <div className="text-slate-400 text-[11px]">Air Pressure / Oxygen Push</div>
              <div className="text-white font-semibold mt-0.5">
                {barometricMmHg} / {piO2MmHg} mmHg
              </div>
            </div>
            <div className="rounded-lg bg-[#070A0F] border border-white/10 p-2.5">
              <div className="text-slate-400 text-[11px]">Expected Blood Oxygen</div>
              <div className="text-cyan-300 font-semibold mt-0.5">
                {spo2AtAltitude.toFixed(1)}%
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export const PhysiologyLibraryView: React.FC<PhysiologyLibraryViewProps> = ({
  initialTab = "library",
}) => {
  const [tab, setTab] = React.useState<"library" | "sources">(initialTab);
  const [selectedSystem, setSelectedSystem] = React.useState<
    "All" | PhysiologyConcept["system"]
  >("All");
  const [search, setSearch] = React.useState("");

  React.useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const filteredConcepts = PHYSIOLOGY_CONCEPTS.filter((c) => {
    const matchesSystem = selectedSystem === "All" || c.system === selectedSystem;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.mechanismSummary.toLowerCase().includes(q) ||
      c.keyFormulaOrPrinciple.toLowerCase().includes(q);
    return matchesSystem && matchesQuery;
  });

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 space-y-6">
      {/* Header & Section Toggle */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-wide text-white">
            Physiology Lab & Reference Library
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Explore the core human physiological equations, mechanisms, simulation boundaries, and academic sources powering HUMAN LIMIT.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#0B101A] p-1 border border-white/10">
          <button
            type="button"
            onClick={() => setTab("library")}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
              tab === "library"
                ? "bg-cyan-500 text-slate-950"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Physiology Compendium
          </button>
          <button
            type="button"
            onClick={() => setTab("sources")}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
              tab === "sources"
                ? "bg-cyan-500 text-slate-950"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Sources & Medical Disclaimer
          </button>
        </div>
      </div>

      {tab === "library" ? (
        <div className="space-y-6">
          <InteractiveBohrAltitudeLab />

          {/* Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-1.5">
              {SYSTEMS.map((sys) => (
                <button
                  key={sys}
                  type="button"
                  onClick={() => setSelectedSystem(sys)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    selectedSystem === sys
                      ? "bg-cyan-500 text-slate-950 font-semibold"
                      : "border border-white/10 bg-[#0B101A] text-slate-300 hover:border-white/25"
                  }`}
                >
                  {sys}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search mechanisms..."
                className="w-full rounded-lg border border-white/15 bg-[#0B101A] py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Concept Cards */}
          <div className="grid gap-5 md:grid-cols-2">
            {filteredConcepts.map((c) => (
              <article
                key={c.id}
                className="rounded-xl border border-white/12 bg-[#0B101A]/90 p-5 space-y-3"
              >
                <div className="text-xs font-mono text-cyan-400">{c.system}</div>
                <h3 className="font-display text-2xl font-bold tracking-wide text-white">
                  {c.title}
                </h3>
                <div className="rounded-md bg-[#070A0F] border border-white/10 px-3 py-2 font-mono text-xs text-amber-300">
                  {c.keyFormulaOrPrinciple}
                </div>
                <p className="text-sm text-slate-200 leading-relaxed">
                  {c.mechanismSummary}
                </p>
                <div className="pt-2 border-t border-white/10 text-xs text-slate-400 space-y-1">
                  <p>
                    <span className="text-slate-200 font-medium">Field Relevance: </span>
                    {c.expeditionRelevance}
                  </p>
                  <p>
                    <span className="text-cyan-300 font-medium">Simulation Model: </span>
                    {c.simulationNote}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Disclaimer Card */}
          <section className="rounded-xl border border-amber-400/35 bg-amber-500/10 p-6 space-y-3">
            <div className="flex items-center gap-2 text-amber-300 font-semibold text-base">
              <ShieldAlert className="h-5 w-5" />
              <span>Educational Simulation Disclaimer & Modeling Scope</span>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">
              HUMAN LIMIT is an educational physiology simulation created for academic learning and scientific engagement. It is <strong>not</strong> a clinical diagnostic tool, medical advice, or wilderness survival training manual. Never apply simulation tactics or dosage values to real-world mountaineering, diving, ultra-endurance, or extreme-weather emergencies.
            </p>
            <p className="text-sm text-slate-300 leading-relaxed">
              <strong>Simplified Model vs. Real Clinical Physiology:</strong> Real human responses vary widely due to genetics, baseline VO2max, medications, prior cold/heat acclimation, chronic comorbidities, and stochastic environmental shifts. While our simulation deterministically models directional relationships—such as Dalton&apos;s Law, the Hill oxyhemoglobin curve, Frank-Starling preload dynamics, sweat sodium dilution, and glycogen-dependent shivering—numeric thresholds (e.g., collapse cutoffs and discrete turn deltas) are calibrated for pedagogical clarity rather than individualized patient prediction.
            </p>
          </section>

          {/* Reputable Sources */}
          <section className="rounded-xl border border-white/12 bg-[#0B101A]/90 p-6 space-y-4">
            <div className="flex items-center gap-2 text-white font-semibold text-lg">
              <BookOpen className="h-5 w-5 text-cyan-400" />
              <span>Reputable Physiology & Wilderness Medicine Sources</span>
            </div>
            <div className="divide-y divide-white/10">
              {EDUCATIONAL_SOURCES.map((src) => (
                <div key={src.title} className="py-4 first:pt-1 last:pb-1">
                  <h3 className="text-sm font-semibold text-white">{src.title}</h3>
                  <div className="mt-0.5 text-xs font-mono text-cyan-400">
                    {src.authors}
                  </div>
                  <p className="mt-1.5 text-xs text-slate-300">{src.topics}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
