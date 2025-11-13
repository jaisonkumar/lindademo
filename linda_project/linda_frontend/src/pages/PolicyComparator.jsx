import React, { useState, useEffect } from "react";
import api from "../api";
import { ArrowLeft, FileText, UploadCloud, Sparkles, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

const PolicyComparator = ({ user }) => {
  const navigate = useNavigate();
  const [file1, setFile1] = useState(null);
  const [file2, setFile2] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // Progress animation
  useEffect(() => {
    let timer;
    if (loading) {
      setProgress(0);
      setElapsed(0);
      timer = setInterval(() => {
        setProgress((p) => (p < 96 ? p + Math.random() * 2 : p));
        setElapsed((t) => t + 0.25);
      }, 200);
    } else {
      setProgress(100);
      clearInterval(timer);
    }
    return () => clearInterval(timer);
  }, [loading]);

  const handleCompare = async () => {
    if (!file1 || !file2) {
      setError("Please upload both PDF files before comparing.");
      return;
    }

    setError(null);
    setLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.append("file1", file1);
    formData.append("file2", file2);

    try {
      const res = await api.post("/api/tools/policy-comparator/", formData, {
        headers: {
          Authorization: `Bearer ${user.access}`,
          "Content-Type": "multipart/form-data",
        },
      });
      setResult(res.data);
    } catch (err) {
      setError("Comparison failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0e0e16] text-gray-100 px-8 py-12 relative overflow-hidden">
      {/* Soft gradient background */}
      <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/10 via-transparent to-indigo-500/10 blur-3xl opacity-30"></div>

      {/* Header */}
      <div className="flex justify-between items-center mb-12 relative z-10">
        <button
          onClick={() => navigate("/toolhub")}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-emerald-400 transition-all"
        >
          <ArrowLeft size={18} /> Back to ToolHub
        </button>

        <div className="flex items-center gap-3">
          <FileText className="w-7 h-7 text-emerald-400 drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
          <h1 className="text-3xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-emerald-200">
            Policy Comparator
          </h1>
        </div>
      </div>

      {/* Upload Section */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-[#141526]/80 backdrop-blur-xl p-10 rounded-3xl border border-gray-800/80 shadow-[0_0_35px_-10px_rgba(16,185,129,0.4)] relative z-10"
      >
        <div className="flex items-center gap-3 mb-6">
          <Sparkles className="w-5 h-5 text-emerald-400 animate-pulse" />
          <p className="text-gray-300 text-sm sm:text-base">
            Upload two <span className="text-emerald-400 font-semibold">PDF</span> policy documents to compare their
            key differences intelligently.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
          {[{ label: "Upload File 1", setter: setFile1, file: file1 },
            { label: "Upload File 2", setter: setFile2, file: file2 }].map((item, idx) => (
            <motion.label
              key={idx}
              whileHover={{ scale: 1.03 }}
              className="flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#1f2035] to-[#232545] border border-gray-700/80 hover:border-emerald-500/50 rounded-2xl p-6 transition-all cursor-pointer relative overflow-hidden"
            >
              <UploadCloud className="w-9 h-9 text-emerald-400 drop-shadow-[0_0_6px_rgba(16,185,129,0.5)]" />
              <span className="text-sm text-gray-300 font-medium">{item.label}</span>
              <input
                type="file"
                className="hidden"
                onChange={(e) => item.setter(e.target.files[0])}
                accept=".pdf"
              />
              <span className="text-gray-400 text-xs italic truncate w-40">
                {item.file ? item.file.name : "No file chosen"}
              </span>
            </motion.label>
          ))}
        </div>

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleCompare}
          disabled={loading}
          className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-semibold py-3 rounded-xl transition-all shadow-[0_0_20px_-5px_rgba(16,185,129,0.4)] hover:shadow-emerald-500/40"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" /> Comparing PDFs...
            </span>
          ) : (
            "🔍 Compare PDFs"
          )}
        </motion.button>

        {/* Progress */}
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-6"
          >
            <div className="flex justify-between text-xs text-gray-400 mb-2">
              <span>Analyzing PDFs...</span>
              <span>{elapsed.toFixed(1)}s elapsed</span>
            </div>
            <div className="w-full bg-[#2a2b45]/80 rounded-full h-2 overflow-hidden">
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: `${progress}%` }}
                transition={{ ease: "easeInOut", duration: 0.2 }}
                className="bg-gradient-to-r from-emerald-400 to-emerald-300 h-2 rounded-full"
              ></motion.div>
            </div>
          </motion.div>
        )}

        {error && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-red-400 mt-4 text-sm"
          >
            {error}
          </motion.p>
        )}
      </motion.div>

      {/* Results Section */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-[#161729]/90 backdrop-blur-xl p-10 rounded-3xl border border-gray-800/80 shadow-[0_0_35px_-10px_rgba(99,102,241,0.3)] mt-12 relative z-10"
          >
            <h2 className="text-xl font-semibold text-emerald-300 mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" /> Comparison Result
            </h2>

            <div className="bg-[#0f101e] p-6 rounded-xl text-sm overflow-auto whitespace-pre-wrap border border-gray-800 max-h-[70vh] leading-relaxed">
              {result?.comparison ? (
                <div className="space-y-2">
                  {result.comparison.split("\n").map((line, idx) => (
                    <p key={idx}>
                      {line.startsWith("-") ? (
                        <span className="text-red-400">{line}</span>
                      ) : line.startsWith("+") ? (
                        <span className="text-green-400">{line}</span>
                      ) : (
                        <span className="text-gray-300">{line}</span>
                      )}
                    </p>
                  ))}
                </div>
              ) : (
                <p className="text-gray-400">No differences found between PDFs.</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PolicyComparator;
