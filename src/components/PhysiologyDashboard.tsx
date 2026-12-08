import React from "react";
import { AlertTriangle, Activity, CheckCircle2, XCircle } from "lucide-react";
import type {
  EnvironmentalState,
  ExpeditionId,
  VitalSigns,
  VitalStatus,
} from "../types/game";
import {
  getActiveSystemicWarnings,
  getVitalStatus,
} from "../engine/physiology";

interface PhysiologyDashboardProps {
  expeditionId: ExpeditionId;
  vitals: VitalSigns;
  previousVitals?: VitalSigns;
  environment: EnvironmentalState;
}

function StatusLabel({ status }: { status: VitalStatus }) {
  if (status === "critical") {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-mono font-medium text-rose-400">
        <XCircle className="h-3 w-3 shrink-0" />
        Danger
      </span>
    );
  }
  if (status === "caution") {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-mono font-medium text-amber-400">
        <AlertTriangle className="h-3 w-3 shrink-0" />
        Working Hard
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-mono font-medium text-emerald-400">
      <CheckCircle2 className="h-3 w-3 shrink-0" />
      Healthy
    </span>
  );
}

const LiveEcgMonitor: React.FC<{ hr: number; spo2: number }> = ({ hr, spo2 }) => {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const hrStatus = getVitalStatus("hr", hr);
  const strokeColor =
    hrStatus === "critical" || spo2 < 76
      ? "#F43F5E"
      : hrStatus === "caution" || spo2 < 90
      ? "#F59E0B"
      : "#10B981";

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let animId = 0;
    let x = 0;
    const width = canvas.width;
    const height = canvas.height;
    const baseline = height * 0.56;

    const ecgVoltage = (phase: number): number => {
      if (phase > 0.1 && phase < 0.19) {
        return -Math.sin(((phase - 0.1) / 0.09) * Math.PI) * 5;
      }
      if (phase >= 0.23 && phase < 0.26) {
        return ((phase - 0.23) / 0.03) * 6;
      }
      if (phase >= 0.26 && phase < 0.30) {
        return 6 - ((phase - 0.26) / 0.04) * 32;
      }
      if (phase >= 0.30 && phase < 0.34) {
        return -26 + ((phase - 0.30) / 0.04) * 34;
      }
      if (phase >= 0.34 && phase < 0.38) {
        return 8 - ((phase - 0.34) / 0.04) * 8;
      }
      if (phase >= 0.48 && phase < 0.63) {
        return -Math.sin(((phase - 0.48) / 0.15) * Math.PI) * 8;
      }
      return 0;
    };

    if (prefersReduced) {
      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      for (let px = 0; px < width; px++) {
        const phase = ((px / width) * 2.2) % 1;
        const y = baseline + ecgVoltage(phase);
        if (px === 0) ctx.moveTo(px, y);
        else ctx.lineTo(px, y);
      }
      ctx.stroke();
      return;
    }

    let lastTime = performance.now();
    let beatPhase = 0;
    const points: Array<{ x: number; y: number }> = [];

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const beatsPerSec = Math.max(0.5, hr / 60);
      beatPhase = (beatPhase + dt * beatsPerSec) % 1;
      const speedPxPerSec = 78;
      x = (x + speedPxPerSec * dt) % width;

      const jitter = spo2 < 78 ? (Math.random() - 0.5) * 2.2 : 0;
      const y = baseline + ecgVoltage(beatPhase) + jitter;

      points.push({ x, y });
      if (points.length > 160) points.shift();

      ctx.clearRect(0, 0, width, height);

      ctx.strokeStyle = "rgba(148, 163, 184, 0.07)";
      ctx.lineWidth = 1;
      for (let gx = 0; gx < width; gx += 24) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, baseline);
      ctx.lineTo(width, baseline);
      ctx.stroke();

      ctx.lineWidth = 1.8;
      for (let i = 1; i < points.length; i++) {
        const p0 = points[i - 1];
        const p1 = points[i];
        if (Math.abs(p1.x - p0.x) > 20) continue;
        const alpha = i / points.length;
        ctx.strokeStyle = strokeColor;
        ctx.globalAlpha = Math.max(0.15, alpha);
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      const head = points[points.length - 1];
      if (head) {
        ctx.fillStyle = strokeColor;
        ctx.beginPath();
        ctx.arc(head.x, head.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [hr, spo2, strokeColor]);

  return (
    <div className="rounded-lg border border-white/10 bg-[#070A0F]/90 p-2.5">
      <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1">
        <span className="inline-flex items-center gap-1.5">
          <Activity className="h-3.5 w-3.5 text-cyan-400" />
          Live Heartbeat Monitor
        </span>
        <span className="tabular-nums text-slate-300">{Math.round(hr)} bpm</span>
      </div>
      <canvas
        ref={canvasRef}
        width={340}
        height={56}
        className="w-full h-14 block"
        aria-label={`Live heartbeat monitor at ${Math.round(hr)} beats per minute`}
      />
    </div>
  );
};

interface VitalBarRowProps {
  label: string;
  valueText: string;
  unit: string;
  deltaText?: string;
  pct: number;
  status: VitalStatus;
  sublabel?: string;
}

const VitalBarRow: React.FC<VitalBarRowProps> = ({
  label,
  valueText,
  unit,
  deltaText,
  pct,
  status,
  sublabel,
}) => {
  const barColor =
    status === "critical"
      ? "bg-rose-500"
      : status === "caution"
      ? "bg-amber-400"
      : "bg-cyan-400";

  return (
    <div className="py-2.5 border-b border-white/8 last:border-b-0">
      <div className="flex items-baseline justify-between gap-2">
        <div>
          <span className="text-xs font-medium text-slate-200">{label}</span>
          {sublabel && (
            <span className="ml-2 text-[11px] text-slate-500">{sublabel}</span>
          )}
        </div>
        <StatusLabel status={status} />
      </div>

      <div className="mt-1 flex items-baseline justify-between gap-2">
        <div className="flex items-baseline">
          <span className="font-mono text-xl font-semibold text-white tabular-nums">
            {valueText}
          </span>
          <span className="ml-1.5 font-mono text-[11px] text-slate-400">{unit}</span>
        </div>
        {deltaText && (
          <span className="font-mono text-[11px] text-slate-400 tabular-nums">
            {deltaText}
          </span>
        )}
      </div>

      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full transition-all duration-300 ${barColor}`}
          style={{ width: `${Math.max(2, Math.min(100, pct))}%` }}
        />
      </div>
    </div>
  );
};

export const PhysiologyDashboard: React.FC<PhysiologyDashboardProps> = ({
  expeditionId,
  vitals,
  previousVitals,
  environment,
}) => {
  const warnings = getActiveSystemicWarnings(vitals, environment);

  const fmtDelta = (curr: number, prev: number | undefined, suffix: string, decimals = 0) => {
    if (prev === undefined) return undefined;
    const diff = curr - prev;
    if (Math.abs(diff) < 0.05) return `0${suffix}`;
    const sign = diff > 0 ? "+" : "";
    return `${sign}${diff.toFixed(decimals)}${suffix}`;
  };

  const sbpStatus = getVitalStatus("sbp", vitals.sbp);
  const dbpStatus = getVitalStatus("dbp", vitals.dbp);
  const bpStatus: VitalStatus =
    sbpStatus === "critical" || dbpStatus === "critical"
      ? "critical"
      : sbpStatus === "caution" || dbpStatus === "caution"
      ? "caution"
      : "nominal";

  const envMetrics: Array<{ label: string; value: string }> = [
    { label: "Outside Temp", value: `${environment.ambientTempC.toFixed(1)} C` },
  ];
  if (environment.altitudeM !== undefined) {
    envMetrics.push({ label: "Elevation", value: `${Math.round(environment.altitudeM)} m` });
  }
  if (environment.inspiredPo2MmHg !== undefined) {
    envMetrics.push({ label: "Air Oxygen Push", value: `${environment.inspiredPo2MmHg.toFixed(1)} mmHg` });
  }
  if (environment.acclimatizationPct !== undefined) {
    envMetrics.push({ label: "Altitude Adjusted", value: `${Math.round(environment.acclimatizationPct)}%` });
  }
  if (environment.depthM !== undefined) {
    envMetrics.push({ label: "Water Depth", value: `${Math.round(environment.depthM)} m` });
  }
  if (environment.pressureAta !== undefined) {
    envMetrics.push({ label: "Water Pressure", value: `${environment.pressureAta.toFixed(1)}x normal` });
  }
  if (environment.narcosisRiskPct !== undefined) {
    envMetrics.push({ label: "Deep Fog Risk", value: `${Math.round(environment.narcosisRiskPct)}%` });
  }
  if (environment.serumSodiumMeqL !== undefined) {
    envMetrics.push({ label: "Blood Salt", value: `${environment.serumSodiumMeqL.toFixed(1)}` });
  }
  if (environment.sweatRateLPerHr !== undefined) {
    envMetrics.push({ label: "Sweat Loss", value: `${environment.sweatRateLPerHr.toFixed(2)} L/hr` });
  }
  if (environment.distanceKm !== undefined && environment.totalDistanceKm !== undefined) {
    envMetrics.push({
      label: "Distance",
      value: `${environment.distanceKm.toFixed(0)} / ${environment.totalDistanceKm} km`,
    });
  }
  if (environment.wetnessPct !== undefined) {
    envMetrics.push({ label: "Wet Clothes", value: `${Math.round(environment.wetnessPct)}%` });
  }

  return (
    <aside
      aria-label="Body Status Monitor"
      className="rounded-xl border border-white/12 bg-[#0B101A]/90 backdrop-blur-md p-4 space-y-4"
    >
      <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
        <h2 className="font-display text-xl font-bold tracking-wide text-white">
          Body Status Monitor
        </h2>
        <span className="text-[11px] font-mono text-slate-400 uppercase">
          {expeditionId}
        </span>
      </div>

      <LiveEcgMonitor hr={vitals.hr} spo2={vitals.spo2} />

      {warnings.length > 0 && (
        <div
          role="alert"
          className="rounded-lg border border-rose-500/35 bg-rose-500/10 p-3 space-y-1.5"
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-300">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>Body Warning Alerts ({warnings.length})</span>
          </div>
          <ul className="space-y-1 text-xs text-rose-100/90 leading-relaxed">
            {warnings.map((w, idx) => (
              <li key={idx}>• {w}</li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <VitalBarRow
          label="Heart Rate"
          valueText={`${Math.round(vitals.hr)}`}
          unit="bpm"
          sublabel="beats/min"
          deltaText={fmtDelta(vitals.hr, previousVitals?.hr, " bpm", 0)}
          pct={((vitals.hr - 35) / 165) * 100}
          status={getVitalStatus("hr", vitals.hr)}
        />
        <VitalBarRow
          label="Blood Pressure"
          valueText={`${Math.round(vitals.sbp)}/${Math.round(vitals.dbp)}`}
          unit="mmHg"
          sublabel="blood push"
          deltaText={
            previousVitals
              ? `${vitals.sbp - previousVitals.sbp >= 0 ? "+" : ""}${Math.round(
                  vitals.sbp - previousVitals.sbp
                )}`
              : undefined
          }
          pct={((vitals.sbp - 65) / 120) * 100}
          status={bpStatus}
        />
        <VitalBarRow
          label="Blood Oxygen (SpO2)"
          valueText={vitals.spo2.toFixed(1)}
          unit="%"
          sublabel="oxygen in blood"
          deltaText={fmtDelta(vitals.spo2, previousVitals?.spo2, "%", 1)}
          pct={((vitals.spo2 - 55) / 45) * 100}
          status={getVitalStatus("spo2", vitals.spo2)}
        />
        <VitalBarRow
          label="Body Temp"
          valueText={vitals.coreTemp.toFixed(1)}
          unit="°C"
          sublabel="normal ~37°C"
          deltaText={fmtDelta(vitals.coreTemp, previousVitals?.coreTemp, "°C", 1)}
          pct={((vitals.coreTemp - 29) / 13) * 100}
          status={getVitalStatus("coreTemp", vitals.coreTemp)}
        />
        <VitalBarRow
          label="Body Water (Hydration)"
          valueText={`${Math.round(vitals.hydration)}`}
          unit="%"
          sublabel="water level"
          deltaText={fmtDelta(vitals.hydration, previousVitals?.hydration, "%", 0)}
          pct={vitals.hydration}
          status={getVitalStatus("hydration", vitals.hydration)}
        />
        <VitalBarRow
          label="Stored Energy (Fuel)"
          valueText={`${Math.round(vitals.glycogen)}`}
          unit="%"
          sublabel="sugar fuel"
          deltaText={fmtDelta(vitals.glycogen, previousVitals?.glycogen, "%", 0)}
          pct={vitals.glycogen}
          status={getVitalStatus("glycogen", vitals.glycogen)}
        />
        <VitalBarRow
          label="Tiredness (Fatigue)"
          valueText={`${Math.round(vitals.fatigue)}`}
          unit="%"
          sublabel="lower is better"
          deltaText={fmtDelta(vitals.fatigue, previousVitals?.fatigue, "%", 0)}
          pct={vitals.fatigue}
          status={getVitalStatus("fatigue", vitals.fatigue)}
        />
      </div>

      <div className="border-t border-white/10 pt-3">
        <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">
          Outside Conditions
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
          {envMetrics.map((m) => (
            <div key={m.label} className="flex flex-col">
              <span className="text-slate-500 text-[11px]">{m.label}</span>
              <span className="font-mono text-slate-200 tabular-nums">{m.value}</span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
};
