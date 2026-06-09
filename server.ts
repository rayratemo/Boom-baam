import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Shared lazy-loaded Gemini SDK helper
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    console.warn("WARNING: GEMINI_API_KEY is not defined or is a placeholder. Server will run with high-fidelity Mock fallback recommendation answers.");
    return null;
  }
  
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });
  }
  return aiClient;
}

// 1. Health endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    geminiSupported: !!process.env.GEMINI_API_KEY,
    time: new Date().toISOString()
  });
});

// 2. Personalized AI recommendation engine POST endpoint
app.post("/api/recommendations", async (req, res) => {
  try {
    const { recentHistory = [], favorites = [], selectedVibe = "General", customPrompt = "" } = req.body;

    // Convert arrays of tracks to simple, descriptive strings for the prompt
    const historyString = recentHistory.length > 0 
      ? recentHistory.map((t: any) => `"${t.title}" by ${t.artist} (${t.genre})`).join(", ")
      : "No songs played yet";
    
    const favoritesString = favorites.length > 0
      ? favorites.map((t: any) => `"${t.title}" by ${t.artist} (${t.genre})`).join(", ")
      : "No liked songs yet";

    const ai = getAiClient();

    if (!ai) {
      // Return beautiful, realistic, pseudo-AI calculated response based on parameters
      // when no API key is supplied, so the interface remains fully usable!
      const fallbackTracks = [
        {
          title: "Neon Stardust",
          artistName: "Vektor Kid",
          genre: "Synthwave",
          whyRecommended: `Due to your preference for "${selectedVibe}" and custom requests. This unreleased retro masterpiece amplifies sub-frequencies.`,
          styleOrVibe: "Retrospective Analog Neon Beat"
        },
        {
          title: "Tokyo Train Rain",
          artistName: "Lofi Dreamer",
          genre: "Lofi Chill",
          whyRecommended: `Matches your history containing acoustic or chill elements. Integrates mellow subway transit recordings.`,
          styleOrVibe: "Cozy Melancholic Ambient"
        },
        {
          title: "Digital Forest",
          artistName: "Maya Rose",
          genre: "Acoustic Folk",
          whyRecommended: `A customized melodic bridge connecting biological guitar frequencies with space synths.`,
          styleOrVibe: "Intimate Redwood Synth Acoustic"
        }
      ];

      return res.json({
        vibeAnalysis: `[Offline/Demo Mode] We analyzed your target style: "${selectedVibe}". You have a strong leaning towards ambient acoustic textures fused with technical electronic drives. This synthesis matches an exploratory, futuristic audiophile.`,
        recommendedGenre: "Somatic Cyber-Folk",
        playlistTitle: `${selectedVibe || "Custom"} Smart Vibe Playlist`,
        playlistDescription: `A simulated smart ambient tracklist customized precisely around: "${customPrompt || "A curated electronic-acoustic soundscape"}". Set your Gemini API key in the secrets panel to enable real generative Gemini recommendations!`,
        recommendedTracks: fallbackTracks,
        curationTips: "We recommend playing this in 432Hz tuning, dimmed room lighting, and repeating the transit track first, or downloading these specific items for offline cabin study."
      });
    }

    // Build the AI text prompt
    const userPrompt = `
      You are an expert musicologist and personalized AI recommendation engine inside RhythmFlow, a Spotify-like player.
      Analyze the user's music history, likes, and active vibe selection, and generate a bespoke, highly customized music recommendation payload.

      User parameters:
      - Selected Vibe/Setting: "${selectedVibe}"
      - Custom User Prompt describing their current mood: "${customPrompt || "None given"}"
      - Recent Listening History: [${historyString}]
      - Favorites / Liked Tracks: [${favoritesString}]

      Task:
      Generate:
      1. A short, highly-articulated "vibeAnalysis" analyzing their music state of mind. Keep it smart, positive, and deeply musicological (e.g. referencing chord profiles, tempos, or dynamic ranges).
      2. A designated "recommendedGenre" representing this state.
      3. A curated, fictional "playlistTitle" and "playlistDescription" matching their target vibe.
      4. A list of 3 highly imaginative "recommendedTracks" with specific "whyRecommended" descriptions detailing why they fit the user's specific history. Make up cool artist names and song names that fit the genre profile!
      5. Practical "curationTips" for the user (e.g., listening order, physical environment pairing, audio equalizer advice).
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            vibeAnalysis: {
              type: Type.STRING,
              description: "Deep, empathetic analysis of user's requested vibe and past audio history alignment."
            },
            recommendedGenre: {
              type: Type.STRING,
              description: "A creative, accurate genre name (can be a compound like 'Retro-Futoristic Lofi')."
            },
            playlistTitle: {
              type: Type.STRING,
              description: "A stylized title for the newly recommended playlist."
            },
            playlistDescription: {
              type: Type.STRING,
              description: "A descriptive note explaining the theme and sound signature of this playlist."
            },
            recommendedTracks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "A creative name for this custom song." },
                  artistName: { type: Type.STRING, description: "A creative name for the musical artist or group." },
                  genre: { type: Type.STRING, description: "The track's genre." },
                  whyRecommended: { type: Type.STRING, description: "Detailed summary linking this track to the user's history and active prompt." },
                  styleOrVibe: { type: Type.STRING, description: "The tempo, key, or texture profile of this track." }
                },
                required: ["title", "artistName", "genre", "whyRecommended", "styleOrVibe"]
              }
            },
            curationTips: {
              type: Type.STRING,
              description: "Tips on equalizer settings or listening environment suited for this collection."
            }
          },
          required: ["vibeAnalysis", "recommendedGenre", "playlistTitle", "playlistDescription", "recommendedTracks", "curationTips"]
        }
      }
    });

    const replyText = response.text;
    if (!replyText) {
      throw new Error("No response string from Gemini API.");
    }

    const payload = JSON.parse(replyText.trim());
    res.json(payload);
  } catch (error: any) {
    console.error("AI recommendations error:", error);
    res.status(500).json({
      error: "Failed to generate recommendations. Please try again.",
      details: error.message
    });
  }
});

// 3. Vite development vs Production static serving integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in development mode. Initializing Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in production mode. Serving static files from ./dist...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`RhythmFlow full-stack server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
