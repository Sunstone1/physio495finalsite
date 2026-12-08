import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: "1mb" }));

function resolvePort(): number {
  const portFlagIdx = process.argv.indexOf("--port");
  if (portFlagIdx !== -1 && process.argv[portFlagIdx + 1]) {
    const parsed = Number(process.argv[portFlagIdx + 1]);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  return Number(process.env.PORT) || 3000;
}

const PORT = resolvePort();

interface AtlasRequestBody {
  mode?: "hint" | "explain" | "ask";
  expeditionTitle?: string;
  scenarioTitle?: string;
  scenarioDescription?: string;
  optionSummaries?: string[];
  vitals?: {
    hr: number;
    sbp: number;
    dbp: number;
    spo2: number;
    coreTemp: number;
    hydration: number;
    glycogen: number;
    fatigue: number;
  };
  environment?: Record<string, string | number>;
  warnings?: string[];
  inventory?: Array<{ name: string; quantity: number }>;
  lastOutcome?: {
    choiceLabel: string;
    mechanismSummary: string;
  };
  userQuestion?: string;
}

function getConfiguredApiKey(): string | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return apiKey;
}

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    atlasAvailable: Boolean(getConfiguredApiKey()),
  });
});

app.post("/api/atlas", async (req, res) => {
  const apiKey = getConfiguredApiKey();
  if (!apiKey) {
    res.status(503).json({
      error: "ATLAS live AI service is not configured. Add GEMINI_API_KEY in Settings > Secrets, or use the Built-in Field Manual Hint below.",
      code: "MISSING_API_KEY",
    });
    return;
  }

  const body = (req.body || {}) as AtlasRequestBody;
  if (!body.vitals || !body.expeditionTitle) {
    res.status(400).json({
      error: "Missing physiological state context for ATLAS analysis.",
      code: "INVALID_REQUEST",
    });
    return;
  }

  const systemInstruction = `You are ATLAS, a friendly human physiology and extreme-environment quest guide inside the educational survival game HUMAN LIMIT.

Your core mission:
1. Analyze the explorer's live body signs (Heart Rate, Blood Pressure, Blood Oxygen, Body Temp, Body Water, Stored Energy, Tiredness) and environment.
2. Explain what is happening inside the body in simple, clear, everyday language—avoid dense medical jargon unless you explain it immediately in plain English.
3. CRITICAL RULE FOR HINTS: When the user is facing an active quest choice, NEVER tell them which option button to pick. Instead, highlight which body system is most at risk right now, explain the trade-off simply, and ask a guiding question so the player figures it out themselves.
4. Keep responses crisp, encouraging, and under 150 words unless the user asks a deeper question. Use plain prose without markdown code blocks or emojis.`;

  const vitalsSummary = [
    `HR: ${Math.round(body.vitals.hr)} bpm`,
    `BP: ${Math.round(body.vitals.sbp)}/${Math.round(body.vitals.dbp)} mmHg`,
    `SpO2: ${body.vitals.spo2.toFixed(1)}%`,
    `Core Temp: ${body.vitals.coreTemp.toFixed(1)} C`,
    `Hydration: ${Math.round(body.vitals.hydration)}%`,
    `Glycogen: ${Math.round(body.vitals.glycogen)}%`,
    `Fatigue: ${Math.round(body.vitals.fatigue)}%`,
  ].join(" | ");

  const envEntries = body.environment
    ? Object.entries(body.environment)
        .map(([k, v]) => `${k}: ${v}`)
        .join(", ")
    : "Standard";

  const inventoryStr =
    body.inventory && body.inventory.length > 0
      ? body.inventory.map((i) => `${i.name} (x${i.quantity})`).join(", ")
      : "None remaining";

  const warningsStr =
    body.warnings && body.warnings.length > 0
      ? body.warnings.join("; ")
      : "No active systemic warnings";

  let taskPrompt = "";
  if (body.mode === "explain" && body.lastOutcome) {
    taskPrompt = `The explorer just took the action "${body.lastOutcome.choiceLabel}". Simulation mechanism summary: "${body.lastOutcome.mechanismSummary}". Explain deeper why these physiological shifts occurred inside the body and how the systems interacted.`;
  } else if (body.mode === "ask" && body.userQuestion) {
    taskPrompt = `The explorer asks: "${body.userQuestion.slice(0, 500)}". Answer their physiology question accurately in the context of their current expedition and vitals without giving away which scenario button to click.`;
  } else {
    taskPrompt = `Provide a contextual physiological assessment and Socratic hint for the current situation. Point out the primary physiological bottleneck or risk factor from the vitals and environment, and guide critical thinking without naming the winning option.`;
  }

  const userPrompt = `Expedition: ${body.expeditionTitle}
Current Stage: ${body.scenarioTitle || "Active Stage"}
Situation: ${body.scenarioDescription || "N/A"}
Current Vitals: ${vitalsSummary}
Environment: ${envEntries}
Active Warnings: ${warningsStr}
Remaining Supplies: ${inventoryStr}
${body.optionSummaries && body.optionSummaries.length > 0 ? `Available Strategic Paths (DO NOT name which one to pick): ${body.optionSummaries.join(" / ")}` : ""}

Task: ${taskPrompt}`;

  try {
    const { GoogleGenAI, ThinkingLevel } = await import("@google/genai");
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: userPrompt,
      config: {
        systemInstruction,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
      },
    });

    const text = response.text?.trim();
    if (!text) {
      res.status(502).json({
        error: "ATLAS returned an empty response. Please try again.",
        code: "EMPTY_RESPONSE",
      });
      return;
    }

    res.json({ reply: text, model: "gemini-4-hydrogen" });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown Gemini API error";
    const statusMatch = message.match(/\b(400|401|403|404|429|500|503)\b/);
    const statusCode = statusMatch ? Number(statusMatch[1]) : 502;
    res.status(statusCode).json({
      error: `ATLAS connection error: ${message}`,
      code: "GEMINI_API_ERROR",
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    const viteReady = import("vite").then(({ createServer: createViteServer }) =>
      createViteServer({
        server: {
          middlewareMode: true,
          hmr: process.env.DISABLE_HMR !== "true",
        },
        appType: "spa",
      })
    );

    viteReady.catch((err) => {
      console.error("Failed to initialize Vite dev middleware:", err);
    });

    app.use(async (req, res, next) => {
      try {
        const vite = await viteReady;
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`HUMAN LIMIT server listening on http://0.0.0.0:${PORT}`);
  });

  server.on("error", (err) => {
    console.error("Server failed to start:", err);
    process.exit(1);
  });
}

startServer();
