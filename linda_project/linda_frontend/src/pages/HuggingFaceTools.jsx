import React, { useState, useEffect } from "react";
import api from "../api";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

const HuggingFaceTools = ({ user }) => {
  const navigate = useNavigate();
  const [task, setTask] = useState("sentiment-analysis");
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  // Simulated progress bar (for UX)
  useEffect(() => {
    let timer;
    if (loading) {
      setProgress(0);
      setElapsed(0);
      timer = setInterval(() => {
        setProgress((p) => (p < 95 ? p + Math.random() * 3 : p)); // stops near 95%
        setElapsed((t) => t + 0.2);
      }, 200);
    } else {
      setProgress(100);
      clearInterval(timer);
    }
    return () => clearInterval(timer);
  }, [loading]);

  const handleRun = async () => {
    if (!input.trim()) return;

    setLoading(true);
    setResult(null);

    try {
      const res = await api.post(
        "/api/tools/huggingface/",
        { task, text: input },
        { headers: { Authorization: `Bearer ${user.access}` } }
      );
      setResult(res.data);
    } catch (err) {
      setResult({ success: false, error: "Failed to run model" });
    } finally {
      setLoading(false);
    }
  };

  const prettyResult = (data) => {
    if (!data?.success) return <p className="text-red-400">{data?.error}</p>;
    const output = data.result;

    if (Array.isArray(output) && typeof output[0] === "object") {
      return (
        <div className="space-y-2">
          {output.map((item, idx) => (
            <div
              key={idx}
              className="bg-[#2a2b45] p-3 rounded-lg text-sm text-gray-300 border border-gray-700"
            >
              {Object.entries(item).map(([key, val]) => (
                <p key={key}>
                  <span className="text-emerald-400 font-semibold">{key}:</span>{" "}
                  {String(val)}
                </p>
              ))}
            </div>
          ))}
        </div>
      );
    }

    return <pre className="text-gray-300">{JSON.stringify(output, null, 2)}</pre>;
  };

  return (
    <div className="min-h-screen bg-[#0e0e16] text-gray-100 px-8 py-10 transition">
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={() => navigate("/toolhub")}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-emerald-400 transition"
        >
          <ArrowLeft size={18} /> Back to ToolHub
        </button>
        <h1 className="text-2xl font-bold text-yellow-400">🤖 HuggingFace Tools</h1>
      </div>

      {/* Model Selector */}
      <div className="bg-[#1a1b2e] p-6 rounded-2xl shadow-lg border border-gray-700 mb-6">
        <label className="text-sm text-gray-300">Select Model Task:</label>
        <select
          value={task}
          onChange={(e) => setTask(e.target.value)}
          className="w-full mt-2 bg-[#2a2b45] text-gray-200 rounded-lg px-3 py-2 border border-gray-700"
        >
          <option value="sentiment-analysis">Sentiment Analysis</option>
          <option value="translation_en_to_fr">English → French Translation</option>
          <option value="text-generation">Text Generation</option>
          <option value="summarization">Summarization</option>
          <option value="zero-shot-classification">Zero Shot Classification</option>
        </select>

        {/* Input Text */}
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter text for the model..."
          className="w-full mt-4 bg-[#2a2b45] text-gray-200 p-3 rounded-lg border border-gray-700 h-32 resize-none"
        ></textarea>

        <button
          onClick={handleRun}
          disabled={loading}
          className="mt-4 w-full bg-yellow-500 hover:bg-yellow-400 text-black font-semibold py-3 rounded-xl transition"
        >
          {loading ? "Running..." : "🚀 Run Model"}
        </button>

        {/* Progress bar and time indicator */}
        {loading && (
          <div className="mt-4">
            <div className="flex justify-between text-xs text-gray-400 mb-1">
              <span>Running model...</span>
              <span>{elapsed.toFixed(1)}s elapsed</span>
            </div>
            <div className="w-full bg-[#2a2b45] rounded-full h-2 overflow-hidden">
              <div
                className="bg-yellow-400 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        )}
      </div>

      {/* Output */}
      {result && (
        <div
          className={`bg-[#1a1b2e] p-6 rounded-2xl border border-gray-700 shadow-lg mt-6 transition-all duration-700 ${
            loading ? "opacity-0" : "opacity-100"
          }`}
        >
          <h2 className="text-lg font-semibold text-yellow-300 mb-3">🧠 Model Output</h2>
          <div className="bg-[#101121] p-4 rounded-lg border border-gray-800 max-h-[70vh] overflow-auto">
            {prettyResult(result)}
          </div>
        </div>
      )}
    </div>
  );
};

export default HuggingFaceTools;
