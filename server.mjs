import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.post("/generate", async (req, res) => {
  const prompt = (req.body?.prompt || "").trim();

  if (!prompt) {
    return res.status(400).json({ error: "Prompt kosong." });
  }

  if (!process.env.GROK_API_KEY) {
    return res.status(500).json({ error: "GROK_API_KEY belum diisi di .env" });
  }

  try {
    const response = await fetch("https://api.x.ai/v1/images/generations", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.GROK_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "grok-2-image",
        prompt,
        size: "1024x1024"
      })
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || "Request ke Grok gagal",
        raw: data
      });
    }

    const imageUrl = data?.data?.[0]?.url;

    if (!imageUrl) {
      return res.status(500).json({
        error: "Grok tidak mengirim URL gambar",
        raw: data
      });
    }

    res.json({ image: imageUrl });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3001, () => {
  console.log("🔥 Server jalan: http://localhost:3001");
  console.log("✅ Health check: http://localhost:3001/health");
});
