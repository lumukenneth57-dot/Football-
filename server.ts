import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// API Routes
app.post("/api/predict", async (req, res) => {
  const { homeTeam, awayTeam, league } = req.body;

  if (!homeTeam || !awayTeam) {
    return res.status(400).json({ error: "Home and away teams are required" });
  }

  try {
    const prompt = `Predict the outcome of a football match between ${homeTeam} and ${awayTeam} in the ${league || 'relevant league'}. 
    Use the latest available statistics, recent form, injury news, and historical head-to-head records.
    Provide a detailed analysis.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            outcome: { type: Type.STRING, enum: ["HOME_WIN", "AWAY_WIN", "DRAW"] },
            scoreline: { type: Type.STRING },
            confidence: { type: Type.NUMBER },
            analysis: { type: Type.STRING },
            homeLogo: { type: Type.STRING, description: "Official transparent logo URL for the home team" },
            awayLogo: { type: Type.STRING, description: "Official transparent logo URL for the away team" },
            probabilities: {
              type: Type.OBJECT,
              properties: {
                home: { type: Type.NUMBER },
                draw: { type: Type.NUMBER },
                away: { type: Type.NUMBER }
              },
              required: ["home", "draw", "away"]
            }
          },
          required: ["outcome", "scoreline", "confidence", "analysis", "probabilities", "homeLogo", "awayLogo"]
        }
      }
    });

    const prediction = JSON.parse(response.text);
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.map((chunk: any) => chunk.web)
      .filter(Boolean) || [];
      
    res.json({ ...prediction, sources });
  } catch (error: any) {
    console.error("Gemini Error:", error);
    res.status(500).json({ error: "Failed to generate prediction", details: error.message });
  }
});

// Search for upcoming matches
app.get("/api/matches", async (req, res) => {
  const query = req.query.q || "major upcoming football matches today";
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `List 5-8 major upcoming football matches scheduled for today or tomorrow. 
      Include league name, home team, away team, and date/time.
      Query: ${query}`,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              homeTeam: { type: Type.STRING },
              awayTeam: { type: Type.STRING },
              homeLogo: { type: Type.STRING, description: "Small official logo URL" },
              awayLogo: { type: Type.STRING, description: "Small official logo URL" },
              date: { type: Type.STRING },
              league: { type: Type.STRING }
            },
            required: ["homeTeam", "awayTeam", "date", "league", "homeLogo", "awayLogo"]
          }
        }
      }
    });

    const matches = JSON.parse(response.text);
    res.json(matches);
  } catch (error: any) {
    console.error("Gemini Error:", error);
    res.status(500).json({ error: "Failed to fetch matches" });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
