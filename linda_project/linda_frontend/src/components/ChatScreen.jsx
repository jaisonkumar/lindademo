import React, { useState, useEffect, useRef } from "react";
import InputBar from "./InputBar";
import AgentSelector from "./AgentSelector";
import axios from "axios";
import PopupModal from "./PopupModal";

const UserIcon = () => (
  <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
    <circle cx="12" cy="8.5" r="4" fill="#a3e635"/>
    <ellipse cx="12" cy="18" rx="7.5" ry="4" fill="#27272a"/>
  </svg>
);
const AiIcon = () => (
  <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
    <rect x="4" y="4" width="16" height="16" rx="8" fill="#22d3ee"/>
    <circle cx="9" cy="12" r="2" fill="#fafafa"/>
    <circle cx="15" cy="12" r="2" fill="#fafafa"/>
    <rect x="9" y="16" width="6" height="1.5" rx="0.75" fill="#fafafa"/>
  </svg>
);
const TableIcon = () => (
  <svg width="24" height="24" fill="none" viewBox="0 0 24 24">
    <rect x="3" y="5" width="18" height="14" rx="3" fill="#38bdf8"/>
    <rect x="7" y="8" width="2" height="8" rx="1" fill="#fff"/>
    <rect x="11" y="8" width="2" height="8" rx="1" fill="#fff"/>
    <rect x="15" y="8" width="2" height="8" rx="1" fill="#fff"/>
  </svg>
);
const ModelIcon = () => (
  <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10" fill="#8b5cf6"/>
    <rect x="7.5" y="15.5" width="9" height="2" rx="1" fill="#fff"/>
    <circle cx="9" cy="10" r="1.5" fill="#fff"/>
    <circle cx="15" cy="10" r="1.5" fill="#fff"/>
  </svg>
);
const XMark = ({ className = '', ...props }) => (
  <svg width="22" height="22" viewBox="0 0 20 20" fill="none" className={className} {...props}>
    <path stroke="#f87171" strokeWidth="2" strokeLinecap="round" d="M6 6l8 8M14 6l-8 8" />
  </svg>
);

const ChatScreen = ({ user }) => {
  const [messages, setMessages] = useState([
    { role: "system", text: "Hello! I am Linda. Ask me anything about your insurance data." },
  ]);
  const [selectedDataset, setSelectedDataset] = useState("motor");
  const [uploadedFile, setUploadedFile] = useState(null);
  const [agent, setAgent] = useState("Linda");
  const [customColumns, setCustomColumns] = useState([]);
  const [popup, setPopup] = useState({ show: false, title: "", message: "", type: "success" });

  const [premiumPopup, setPremiumPopup] = useState(false);
  const [limitType, setLimitType] = useState("");
  const [selectedTargetCol, setSelectedTargetCol] = useState("");
  const [fileReady, setFileReady] = useState(false);
  const productClassMapping = {
  "0": "Third-Party",
  "1": "Comprehensive",
  "2": "Fire & Theft"
};

  // Use arrays of results to stack chronologically
  const [resultTables, setResultTables] = useState([]); // { id, rows, code, title }
  const [modelResults, setModelResults] = useState([]); // { id, summary, details }

  const messagesEndRef = useRef(null);

  // Unique id generator
  const uniqueId = (() => {
    let id = 1;
    return () => ++id;
  })();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, resultTables, modelResults]);

  const sendMessage = async (text, mode = "chat") => {
    if (!text.trim()) return;
    setMessages((prev) => [...prev, { role: "user", text }]);

    if (!user?.access) {
      setMessages((prev) => [...prev, { role: "ai", text: "User not authenticated." }]);
      return;
    }

    try {
      if (mode === "chat") {
        const response = await axios.post(
          "http://localhost:8000/api/query/",
          { question: text, dataset: selectedDataset, agent },
          { headers: { Authorization: `Bearer ${user.access}` } }
        );
        if (response.data.error?.includes("limit reached") || response.data.error?.includes("Upgrade to premium")) {
          setLimitType(mode);
          setPremiumPopup(true);
        } else {
          setMessages((prev) => [...prev, { role: "ai", text: response.data.answer || "Error getting response." }]);
        }
      } else if (mode === "query") {
        const formData = new FormData();
        formData.append("question", text);
        formData.append("dataset", selectedDataset);
        formData.append("agent", agent);
        if (selectedDataset === "custom" && uploadedFile) {
          formData.append("file", uploadedFile);
        }
        const response = await axios.post(
          "http://localhost:8000/api/query/",
          formData,
          {
            headers: {
              Authorization: `Bearer ${user.access}`,
              "Content-Type": "multipart/form-data",
            },
          }
        );
        if (response.data.success) {
          const { code, rows } = response.data;
          setResultTables((prev) => [...prev, { id: uniqueId(), rows, code, title: selectedDataset }]); // append at end (chron order)
          setMessages((prev) => [
            ...prev,
            { role: "ai", text: `Query executed on ${selectedDataset} dataset.\n\n**Code:** \`${code}\`` },
          ]);
        } else {
          if (response.data.error?.includes("limit reached") || response.data.error?.includes("Upgrade to premium")) {
            setLimitType(mode);
            setPremiumPopup(true);
          } else {
            setMessages((prev) => [...prev, { role: "ai", text: `Query failed: ${response.data.error}` }]);
          }
        }
      } else if (mode === "model") {
        const response = await axios.post(
          "http://localhost:8000/api/recommend/",
          {
            dataset: "motor",
            target_col: "Recommended_Product",
            features: "{}",
          },
          { headers: { Authorization: `Bearer ${user.access}` } }
        );
        if (response.data.error?.includes("limit reached") || response.data.error?.includes("Upgrade to premium")) {
          setLimitType(mode);
          setPremiumPopup(true);
        } else if (response.data.success) {
          const { predicted_label, probabilities, metrics } = response.data;
          setModelResults((prev) => [...prev, {
            id: uniqueId(),
            summary: predicted_label || "N/A",
            details: { probabilities, metrics }
          }]); // append at end for chronological order
          setMessages((prev) => [...prev, { role: "ai", text: `Model Prediction: **${predicted_label}**` }]);
        } else {
          setMessages((prev) => [...prev, { role: "ai", text: `Model failed: ${response.data.error}` }]);
        }
      }
    } catch {
      setMessages((prev) => [...prev, { role: "ai", text: "Server error. Please try again later." }]);
    }
  };

  const handleCustomModelSubmit = async () => {
    if (!uploadedFile || !selectedTargetCol) {
      setPopup({ show: true, title: "Error", message: "Please upload a CSV and select a target column.", type: "error" });
      return;
    }
    const formData = new FormData();
    formData.append("dataset", "custom");
    formData.append("target_col", selectedTargetCol);
    formData.append("file", uploadedFile);
    try {
      const response = await axios.post(
        "http://localhost:8000/api/recommend/",
        formData,
        {
          headers: {
            Authorization: `Bearer ${user.access}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      if (response.data.success) {
        const { predicted_label, probabilities, metrics } = response.data;
        setModelResults((prev) => [...prev, {
          id: uniqueId(),
          summary: predicted_label || "N/A",
          details: { probabilities, metrics }
        }]);
        setMessages(prev => [...prev, { role: "ai", text: `Custom model trained! Predicted label: **${predicted_label}**` }]);
      } else {
        setPopup({ show: true, title: "Error", message: "Model training failed", type: "error" });
      }
    } catch {
      setPopup({ show: true, title: "Error", message: "Server error during model training", type: "error" });
    }
  };

  const removeTable = (id) => setResultTables(prev => prev.filter(rt => rt.id !== id));
  const removeModelResult = (id) => setModelResults(prev => prev.filter(mr => mr.id !== id));

  return (
    <div className="flex flex-col h-screen bg-[#0d0d0d] text-gray-100">
      {/* Header & Dataset Selector */}
      <div className="border-b border-gray-800 bg-[#1a1a1a] p-4 flex justify-between items-center shadow-sm">
        <h1 className="text-lg font-semibold text-emerald-400">Linda</h1>
        <div className="flex items-center gap-4">
          <AgentSelector agent={agent} setAgent={setAgent} />
          {!user?.is_premium && !user?.is_superuser && !user?.premium_requested && (
            <button
              onClick={async () => {
                try {
                  await axios.post(
                    "http://localhost:8000/api/request-premium/",
                    {},
                    { headers: { Authorization: `Bearer ${user.access}` } }
                  );
                  setPopup({ show: true, title: "Success", message: "Premium request submitted!", type: "success" });
                } catch {
                  setPopup({ show: true, title: "Error", message: "Failed to submit premium request.", type: "error" });
                }
              }}
              className="bg-yellow-500 hover:bg-yellow-400 text-black px-4 py-1 rounded-lg text-sm font-medium"
            >
              Request Premium
            </button>
          )}
          {user?.premium_requested && !user?.is_premium && !user?.is_superuser && (
            <span className="text-yellow-400 text-sm italic">⏳ Premium request pending</span>
          )}
        </div>
      </div>
      <div className="bg-[#141414] border-b border-gray-800 px-4 py-3 flex flex-wrap gap-3 items-center text-sm">
        <span className="text-gray-400">Dataset:</span>
        <select
          value={selectedDataset}
          onChange={(e) => setSelectedDataset(e.target.value)}
          className="bg-[#1f1f1f] border border-gray-700 text-gray-200 rounded-xl px-3 py-1 focus:ring-emerald-500 focus:outline-none"
        >
          <option value="motor"> Motor Insurance</option>
          <option value="life"> Life Insurance</option>
          <option value="custom">Custom Upload</option>
        </select>

        {selectedDataset === "custom" && (
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="file"
              accept=".csv"
              onChange={async (e) => {
                const file = e.target.files[0];
                setUploadedFile(file);
                if (!file) return;

                const formData = new FormData();
                formData.append("file", file);

                try {
                  const res = await axios.post(
                    "http://localhost:8000/api/get-columns/",
                    formData,
                    {
                      headers: {
                        Authorization: `Bearer ${user.access}`,
                        "Content-Type": "multipart/form-data",
                      },
                    }
                  );
                  if (res.data.success) {
                    setCustomColumns(res.data.columns);
                    setFileReady(true);
                  } else {
                    setPopup({ show: true, title: "Error", message: "Failed to read columns", type: "error" });
                  }
                } catch {
                  setPopup({ show: true, title: "Error", message: "Error reading CSV columns", type: "error" });
                }
              }}
              className="text-gray-300 text-sm file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-emerald-600 file:text-white hover:file:bg-emerald-500"
            />
            {fileReady && customColumns.length > 0 && (
              <select
                value={selectedTargetCol}
                onChange={(e) => setSelectedTargetCol(e.target.value)}
                className="bg-[#1f1f1f] border border-gray-700 text-gray-200 rounded-xl px-3 py-1"
              >
                <option value="">Select target column</option>
                {customColumns.map((col) => (
                  <option key={col} value={col}>{col}</option>
                ))}
              </select>
            )}
            {fileReady && selectedTargetCol && (
              <button
                onClick={() => handleCustomModelSubmit()}
                className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-1 rounded-lg font-medium"
              >
                Submit
              </button>
            )}
          </div>
        )}
      </div>

      {/* Chat + Results Container */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
        {/* Chat messages */}
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {msg.role === "ai" && (
              <span className="mr-3 flex-shrink-0 flex items-end"><AiIcon /></span>
            )}
            {msg.role === "user" && (
              <span className="ml-3 flex-shrink-0 flex items-end order-2"><UserIcon /></span>
            )}
            <div
              className={`
                max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-md transition-all duration-300
                ${msg.role === "user"
                  ? "bg-gradient-to-r from-emerald-600 to-emerald-500 text-white rounded-br-none"
                  : msg.role === "system"
                  ? "bg-[#202123] text-gray-300 italic rounded-t-2xl rounded-bl-none"
                  : "bg-[#2a2b32] text-gray-200 border border-gray-700 rounded-bl-none"
                }
              `}
            >
              {msg.text}
            </div>
          </div>
        ))}

        {/* Query result tables - appear after chat messages, stacked chronologically */}
        {resultTables.map(rt => (
          <div key={rt.id} className="bg-[#111111] border border-gray-800 rounded-2xl p-4 shadow-lg animate-fade-in relative">
            <div className="flex items-center mb-3">
              <TableIcon />
              <h3 className="text-emerald-400 font-semibold ml-2">Query Result ({rt.rows.length} rows)</h3>
              <button onClick={() => removeTable(rt.id)} className="ml-auto hover:opacity-80" title="Remove">
                <XMark />
              </button>
            </div>
            <div className="overflow-x-auto max-h-[400px] scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
              <table className="min-w-full text-sm border-collapse">
                <thead className="bg-[#1a1a1a] sticky top-0">
                  <tr>
                    {Object.keys(rt.rows[0] || {}).map((col) => (
                      <th key={col} className="px-3 py-2 text-left font-medium text-gray-300 border-b border-gray-700">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rt.rows.slice(0, 20).map((row, idx) => (
                    <tr key={idx} className="hover:bg-[#1f1f1f] transition-colors border-b border-gray-800">
                      {Object.values(row).map((val, j) => (
                        <td key={j} className="px-3 py-2 text-gray-300">{String(val)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="text-xs text-gray-400 px-2 pt-2">
              Dataset: {rt.title} | Code: <code>{rt.code}</code>
            </div>
          </div>
        ))}

        {/* Model results - appear stacked beneath tables and messages */}
        {modelResults.map(mr => (
          <div key={mr.id} className="bg-[#0c0c0c] border border-gray-800 rounded-2xl p-6 shadow-md space-y-4 transition-all duration-300 hover:shadow-lg relative">
            <div className="flex items-center mb-3">
              <ModelIcon />
              <h3 className="text-xl font-semibold text-purple-400 ml-2">Model Prediction</h3>
              <button onClick={() => removeModelResult(mr.id)} className="ml-auto hover:opacity-80" title="Remove">
                <XMark />
              </button>
            </div>
            <div className="bg-gradient-to-r from-[#121212] to-[#1c1c1c] rounded-xl p-4 border border-gray-800">
              <p className="text-gray-400 text-sm mb-1">Predicted Product</p>
              <p className="text-2xl font-bold text-emerald-400">{mr.summary || "N/A"}</p>
            </div>
            {Array.isArray(mr.details.probabilities) && mr.details.probabilities.length > 0 && (
              <div>
                <h4 className="text-gray-400 font-medium mb-3">Class Probabilities</h4>
                <div className="space-y-3">
                  {Object.entries(mr.details.probabilities[0]).map(([label, prob]) => (
                    <div key={label}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-300">{productClassMapping[label] || label}</span>
                        <span className="text-emerald-400">{isNaN(prob) ? "0.00" : prob.toFixed(2)}%</span>
                      </div>
                      <div className="w-full bg-gray-800 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-emerald-500 to-emerald-400 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(prob, 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {mr.details.metrics && (
              <div className="pt-2">
                {/* <h4 className="text-gray-400 font-medium mb-2">Model Metrics</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm text-gray-300">
                  {Object.entries(mr.details.metrics).map(([key, val]) => (
                    <div key={key} className="bg-[#121212] border border-gray-800 rounded-lg p-2 flex justify-between">
                      <span className="capitalize text-gray-400">{key}</span>
                      <span className="text-emerald-400 font-medium">{typeof val === "number" ? val.toFixed(3) : String(val)}</span>
                    </div>
                  ))}
                </div> */}
              </div>
            )}
          </div>
        ))}

        <div ref={messagesEndRef} />
      </div>

      {/* Sticky Input Bar at bottom */}
      <div className="border-t border-gray-800 bg-[#1a1a1a] p-4">
        <InputBar sendMessage={sendMessage} disabled={premiumPopup} />
      </div>

      {/* Premium Popup */}
      {premiumPopup && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex justify-center items-center z-50">
          <div className="bg-[#111] border border-gray-700 rounded-2xl shadow-2xl w-[90%] sm:w-[450px] p-6 text-gray-200 relative">
            <h2 className="text-2xl font-bold text-emerald-400 mb-3 text-center">Unlock Premium Access</h2>
            <p className="text-sm text-gray-400 text-center mb-5">
              You’ve reached the free limit for{" "}
              <span className="text-emerald-400 font-medium">{limitType.toUpperCase()}</span> requests.
              <br />
              Upgrade to Premium to enjoy:
            </p>
            <ul className="list-disc list-inside text-sm text-gray-300 mb-5 space-y-1">
              <li>Unlimited uploads, queries, and model runs</li>
              <li>Priority AI processing</li>
              <li>Access to advanced analytics and datasets</li>
            </ul>
            <div className="flex justify-center gap-3 mt-6">
              <button
                onClick={async () => {
                  try {
                    await axios.post(
                      "http://localhost:8000/api/request-premium/",
                      {},
                      { headers: { Authorization: `Bearer ${user.access}` } }
                    );
                    setPopup({ show: true, title: "User Created", message: "Premium request submitted!", type: "success" });
                    setPremiumPopup(false);
                  } catch {
                    setPopup({ show: true, title: "Error", message: "Failed to submit premium request", type: "error" });
                  }
                }}
                className="bg-gradient-to-r from-yellow-500 to-yellow-400 hover:from-yellow-400 hover:to-yellow-300 text-black font-medium px-4 py-2 rounded-xl"
              >
                Request Premium
              </button>
              <button onClick={() => setPremiumPopup(false)} className="border border-gray-700 text-gray-300 hover:text-white px-4 py-2 rounded-xl">
                Maybe Later
              </button>
            </div>
          </div>
        </div>
      )}
      <PopupModal
        show={popup.show}
        title={popup.title}
        message={popup.message}
        type={popup.type}
        onClose={() => setPopup({ show: false, title: "", message: "", type: "success" })}
      />
    </div>
  );
};

export default ChatScreen;
