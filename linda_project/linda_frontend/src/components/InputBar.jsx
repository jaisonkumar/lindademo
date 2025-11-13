import React, { useState, useRef, useEffect } from "react";
import {
  SendHorizonal,
  ChevronUp,
  Brain,
  MessageSquare,
  Database,
} from "lucide-react";

const InputBar = ({ sendMessage, disabled }) => {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState("chat"); // "chat" | "query" | "model"
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  const handleSend = () => {
    if (!input.trim()) return;
    sendMessage(input, mode);
    setInput("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getModeLabel = () => {
    switch (mode) {
      case "chat":
        return "Chat";
      case "query":
        return "Query";
      case "model":
        return "Model";
      default:
        return "Chat";
    }
  };

  const getModeIcon = () => {
    switch (mode) {
      case "chat":
        return <MessageSquare className="w-4 h-4 text-emerald-400" />;
      case "query":
        return <Database className="w-4 h-4 text-blue-400" />;
      case "model":
        return <Brain className="w-4 h-4 text-purple-400" />;
      default:
        return <MessageSquare className="w-4 h-4 text-emerald-400" />;
    }
  };

  return (
    <div className="w-full flex items-center space-x-3 bg-[#12131f]/70 backdrop-blur-xl border border-gray-800 rounded-2xl px-4 py-3 shadow-[0_0_15px_-5px_rgba(16,185,129,0.4)] focus-within:ring-1 focus-within:ring-emerald-500 transition">
      {/* Mode Selector */}
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setOpen(!open)}
          className={`flex items-center gap-2 text-sm px-3 py-2 rounded-xl bg-gradient-to-r from-[#1a1b2e] to-[#17182b] border border-gray-700/70 text-gray-200 hover:border-emerald-500/40 transition-all duration-200 shadow-inner ${
            open ? "ring-1 ring-emerald-500/40" : ""
          }`}
        >
          {getModeIcon()}
          <span className="ml-1 font-medium">{getModeLabel()}</span>
          <ChevronUp
            className={`w-4 h-4 opacity-60 transition-transform ${
              open ? "rotate-180" : "rotate-0"
            }`}
          />
        </button>

        {/* Dropdown (opens upward now) */}
        {open && (
          <div className="absolute bottom-12 left-0 w-40 bg-[#11121c] border border-gray-700 rounded-xl shadow-2xl z-50 animate-fade-in backdrop-blur-md overflow-hidden">
            {[
              {
                label: "Normal Chat",
                value: "chat",
                icon: <MessageSquare className="w-4 h-4" />,
                color: "text-emerald-400",
              },
              {
                label: "Query",
                value: "query",
                icon: <Database className="w-4 h-4" />,
                color: "text-blue-400",
              },
              {
                label: "Model",
                value: "model",
                icon: <Brain className="w-4 h-4" />,
                color: "text-purple-400",
              },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => {
                  setMode(opt.value);
                  setOpen(false);
                }}
                className={`flex items-center gap-2 w-full text-left px-4 py-2 text-sm hover:bg-[#1b1c2b] transition ${
                  mode === opt.value ? `${opt.color} font-medium` : "text-gray-300"
                }`}
              >
                {opt.icon}
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Input box */}
      <textarea
        rows="1"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        placeholder={
          disabled
            ? "Premium required to continue..."
            : `Send a ${getModeLabel().toLowerCase()} message...`
        }
        className={`flex-1 resize-none bg-transparent text-gray-100 placeholder-gray-500 outline-none text-sm sm:text-base leading-relaxed ${
          disabled ? "opacity-50 cursor-not-allowed" : ""
        }`}
      />

      {/* Send button */}
      <button
        onClick={handleSend}
        disabled={disabled}
        className={`flex items-center justify-center p-2 rounded-xl transition-transform duration-200 ${
          disabled
            ? "bg-gray-700 cursor-not-allowed opacity-60"
            : "bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.3)] hover:shadow-[0_0_15px_rgba(16,185,129,0.5)] active:scale-95"
        }`}
      >
        <SendHorizonal className="w-5 h-5 text-white" />
      </button>
    </div>
  );
};

export default InputBar;
