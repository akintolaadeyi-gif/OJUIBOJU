import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import Anthropic from "@anthropic-ai/sdk";
import { config } from "dotenv";

config();

const app = express();
app.set("trust proxy", 1);
const PORT = process.env.PORT || 3001;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: "*", methods: ["GET", "POST"], allowedHeaders: ["Content-Type"] }));
app.use(express.json({ limit: "10kb" }));

const limiter = rateLimit({ windowMs: 15*60*1000, max: 100, standardHeaders: true, legacyHeaders: false });
app.use(limiter);
const aiLimiter = rateLimit({ windowMs: 15*60*1000, max: 20 });

function sanitize(str) {
  if (typeof str !== "string") return "";
  return str.replace(/<[^>]*>/g, "").replace(/[^\w\s\-.,!?()]/g, "").slice(0, 200);
}

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

app.post("/api/generate", aiLimiter, async (req, res) => {
  const prompt = sanitize(req.body.prompt);
  if (!prompt) return res.status(400).json({ error: "Invalid prompt." });
  try {
    const message = await client.messages.create({
      model: "claude-haiku-4-5",
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }],
    });
    res.json({ result: message.content[0].text });
  } catch (err) {
    res.status(500).json({ error: "Generation failed." });
  }
});

app.get("/api/youtube-search", async (req, res) => {
  const q = sanitize(req.query.q);
  if (!q) return res.status(400).json({ error: "Invalid query." });
  try {
    const yearOnlyMatch = q.match(/^(19[89]\d|20[012]\d)$/);
    const targetYear = yearOnlyMatch ? parseInt(yearOnlyMatch[0]) : null;
    const hasYoruba = q.toLowerCase().includes("yoruba");
    let searchQ;
    if (targetYear) {
      searchQ = `Yoruba movie ${targetYear} full movie`;
    } else if (hasYoruba) {
      searchQ = q;
    } else {
      searchQ = q + " Yoruba full movie";
    }
    const response = await fetch("https://www.youtube.com/results?search_query=" + encodeURIComponent(searchQ));
    const html = await response.text();
    const matches = [...html.matchAll(/"videoId":"([a-zA-Z0-9_-]{11})"/g)];
    const ids = [...new Set(matches.map(m => m[1]))].slice(0, 60);
    const titleMatches = [...html.matchAll(/"title":{"runs":\[{"text":"([^"]+)"/g)];
    const titles = titleMatches.map(m => m[1]).slice(0, 60);
    const videos = ids.map((id, i) => {
      const title = titles[i] || q;
      const yearInTitle = title.match(/\b(19[89]\d|20[012]\d)\b/);
      let year = yearInTitle ? parseInt(yearInTitle[0]) : null;
      if (targetYear && !year) {
        const anyYear = title.match(/\b(19\d{2}|20[012]\d)\b/g);
        if (!anyYear) year = targetYear;
      }
      return { id, title, thumbnail: `https://img.youtube.com/vi/${id}/mqdefault.jpg`, year };
    });
    let filteredVideos = videos;
    if (targetYear) {
      const strictMatch = videos.filter(v => v.year === targetYear);
      if (strictMatch.length >= 4) {
        filteredVideos = strictMatch;
      } else {
        const relaxed = videos.filter(v => v.year && Math.abs(v.year - targetYear) <= 2);
        filteredVideos = relaxed.length > 0 ? relaxed : videos;
      }
    }
    // Filter out videos that block embedding using oembed check
    const embeddableVideos = [];
    for (const video of filteredVideos.slice(0, 40)) {
      try {
        const oembedRes = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${video.id}&format=json`);
        if (oembedRes.ok) embeddableVideos.push(video);
      } catch(_) {}
      if (embeddableVideos.length >= 20) break;
    }
    res.json({ videos: embeddableVideos.length > 0 ? embeddableVideos : filteredVideos });
  } catch (err) {
    res.status(500).json({ error: "Search failed." });
  }
});

app.use((req, res) => res.status(404).json({ error: "Not found." }));
app.use((err, req, res, next) => { res.status(500).json({ error: "Internal server error." }); });
app.listen(PORT, () => console.log("Server running on http://localhost:" + PORT));
