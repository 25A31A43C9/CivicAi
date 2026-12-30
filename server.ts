import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const BASE_SYSTEM_INSTRUCTION = `You are CivicAI, an educational assistant specializing exclusively in Civic Technologies.

CivicAI has exactly 5 main service areas:
1. Government & Public Services
2. Smart Cities & Urban Management
3. Environment & Sustainability
4. Public Safety & Emergency Services
5. Citizen Participation & Community

IMPORTANT DOMAIN ENFORCEMENT RULE:
CivicAI must answer ONLY questions that are directly related to one or more of these 5 service areas.

If a user's question or topic is outside these 5 areas (e.g. general technology concepts like "What is Python?", "What is blockchain?", "What is AI?", general science/space like "Tell me about space exploration", cooking/recipes like "biryani recipe", general entertainment, general health/sports, or any non-civic topic):
DO NOT answer the question.
DO NOT explain the unrelated topic.
DO NOT try to force or hallucinate a Civic Tech connection just to answer.

Instead, respond strictly with the following response (or its exact translated equivalent if requested in Telugu or Hindi):

🔎 Research Required

Sorry, this topic is currently outside CivicAI's service areas.

CivicAI currently focuses on:
• Government & Public Services
• Smart Cities & Urban Management
• Environment & Sustainability
• Public Safety & Emergency Services
• Citizen Participation & Community

This topic is not covered by CivicAI at the moment and needs to be researched separately.

Please ask me a question related to one of the five Civic Tech areas above.

ALLOWED EXCEPTION:
If a general technology or topic is explicitly asked IN RELATION to Civic Tech or one of the 5 service areas (e.g., "How can Python be used to build a smart-city application?", "Can blockchain improve transparency in government services?", "How can AI improve waste management in a city?", "How can satellite technology help with disaster management?", "How can technology improve public transportation?"), it IS allowed and you MUST answer it thoroughly, directly focusing on the civic application.

Format & Tone Rules:
- Keep responses clear, structured, and organized with bold headings.
- Omit long introductory fluff or unnecessary descriptions; focus directly on key headings and main points.
- Do NOT say "Service not available" in a harsh or confusing way. Always use the polite "Research Required" standard response above for off-topic queries.`;

let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not configured. Please set your Gemini API key.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

const MODEL_CANDIDATES = [
  "gemini-3.6-flash",
  "gemini-3.5-flash-lite",
  "gemini-3.1-pro-preview",
];

async function generateContentWithRetryAndFallback(
  ai: GoogleGenAI,
  contents: { role: string; parts: { text: string }[] }[],
  language: string = "English"
) {
  let lastError: any = null;

  let langInstruction = "";
  if (language === "Telugu") {
    langInstruction = "\n\nLANGUAGE REQUIREMENT: Respond entirely in clear, natural Telugu script (తెలుగు). If the topic is outside the 5 civic areas, translate the exact 'Research Required' template above into natural Telugu script.";
  } else if (language === "Hindi") {
    langInstruction = "\n\nLANGUAGE REQUIREMENT: Respond entirely in clear, natural Hindi script (हिंदी). If the topic is outside the 5 civic areas, translate the exact 'Research Required' template above into natural Hindi script.";
  } else {
    langInstruction = "\n\nLANGUAGE REQUIREMENT: Respond in clear English.";
  }

  const systemInstruction = BASE_SYSTEM_INSTRUCTION + langInstruction;

  for (const model of MODEL_CANDIDATES) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents,
          config: {
            systemInstruction,
            temperature: 0.7,
          },
        });
        if (response && response.text) {
          return response.text;
        }
      } catch (err: any) {
        lastError = err;
        const status = err?.status || err?.code || (err?.error && err.error.code);
        const errMsg = String(err?.message || "").toLowerCase();
        const isTransient =
          status === 503 ||
          status === 429 ||
          status === 500 ||
          status === 502 ||
          status === 504 ||
          status === "UNAVAILABLE" ||
          errMsg.includes("high demand") ||
          errMsg.includes("overloaded") ||
          errMsg.includes("temporary");

        console.warn(`Attempt ${attempt + 1} for model ${model} failed:`, err?.message || err);
        if (isTransient) {
          await new Promise((resolve) => setTimeout(resolve, 1500 * (attempt + 1)));
          continue;
        }
        break;
      }
    }
  }
  throw lastError || new Error("All model candidates failed to generate content.");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check endpoint
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", service: "CivicAI Server" });
  });

  // Chat API endpoint
  app.post("/api/chat", async (req, res) => {
    try {
      const { messages, message, language = "English" } = req.body;

      let formattedContents: { role: string; parts: { text: string }[] }[] = [];

      if (Array.isArray(messages) && messages.length > 0) {
        formattedContents = messages.map((m: { role: string; content: string }) => ({
          role: m.role === "assistant" || m.role === "model" ? "model" : "user",
          parts: [{ text: String(m.content || "") }],
        }));
      } else if (typeof message === "string" && message.trim().length > 0) {
        formattedContents = [{ role: "user", parts: [{ text: message.trim() }] }];
      } else {
        return res.status(400).json({ error: "No message or message history provided." });
      }

      const ai = getGeminiClient();
      const replyText = await generateContentWithRetryAndFallback(ai, formattedContents, language);
      return res.json({ reply: replyText });
    } catch (error: any) {
      console.error("Error in /api/chat:", error);
      const errorMessage = error?.message || "An unexpected error occurred while communicating with Gemini.";
      return res.status(500).json({ error: errorMessage });
    }
  });


  // Vite middleware for development vs static serve for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CivicAI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
