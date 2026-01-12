import { useState } from "react";

export default function App() {
  const [prompt, setPrompt] = useState("old man realistic portrait cinematic lighting");
  const [image, setImage] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    setImage("");
    setStatus("⏳ Mengirim request ke server...");

    try {
      const res = await fetch("http://localhost:3001/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt })
      });

      const data = await res.json();

      if (!res.ok) {
        setStatus("❌ Backend error:\n" + JSON.stringify(data, null, 2));
        setLoading(false);
        return;
      }

      if (!data.image) {
        setStatus("❌ Response tidak ada image:\n" + JSON.stringify(data, null, 2));
        setLoading(false);
        return;
      }

      setImage(data.image);
      setStatus("✅ Berhasil generate");
    } catch (e) {
      setStatus("❌ Fetch error: " + e.message);
    }

    setLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0f172a", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontFamily: "sans-serif", padding: 16 }}>
      <div style={{ width: 600, maxWidth: "100%", background: "#020617", padding: 20, borderRadius: 12 }}>
        <h1 style={{ marginTop: 0 }}>Grok Image Generator</h1>

        <input
          style={{ width: "100%", padding: 10, marginBottom: 10, borderRadius: 8 }}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />

        <button
          onClick={generate}
          disabled={loading}
          style={{ width: "100%", padding: 10, borderRadius: 8, fontWeight: 700, cursor: "pointer" }}
        >
          {loading ? "Loading..." : "Generate"}
        </button>

        {status && (
          <pre style={{ whiteSpace: "pre-wrap", marginTop: 10, background: "rgba(255,255,255,0.06)", padding: 10, borderRadius: 8 }}>
            {status}
          </pre>
        )}

        {image && (
          <img
            src={image}
            alt="result"
            style={{ width: "100%", marginTop: 10, borderRadius: 10 }}
            onError={() => setStatus((s) => s + "\n\n❌ Gambar gagal diload (URL invalid/expired).")}
          />
        )}
      </div>
    </div>
  );
}
