import { useState } from "react";
import { useNavigate } from "react-router-dom";

const UrlForm = () => {
  const [url, setUrl] = useState("");

  const navigate = useNavigate();

  const handleAnalyze = () => {
    if (!url) return;

    navigate(
      `/report?url=${encodeURIComponent(url)}&device=mobile`
    );
  };

  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
      <div className="flex gap-4">
        <input
          type="text"
          placeholder="https://example.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="h-14 flex-1 rounded-2xl border border-white/10 bg-black/20 px-5 outline-none"
        />

        <button
          onClick={handleAnalyze}
          className="rounded-2xl bg-white px-8 font-semibold text-black"
        >
          Analyze
        </button>
      </div>
    </div>
  );
};

export default UrlForm;