import React from "react";

const AgentSelector = ({ agent, setAgent }) => {
  return (
    <div className="flex items-center gap-3 text-gray-300">
      <label
        htmlFor="agent"
        className="text-sm font-medium text-gray-400 tracking-wide"
      >
        AI Agent:
      </label>

      <select
        id="agent"
        value={agent}
        onChange={(e) => setAgent(e.target.value)}
        className="bg-[#2a2b32] text-gray-100 border border-gray-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200 hover:border-emerald-400"
      >
        <option value="Gemini">Gemini (Default)</option>
        <option value="ChatGPT">ChatGPT</option>
        <option value="OpenRouter">OpenRouter</option>
      </select>
    </div>
  );
};

export default AgentSelector;
