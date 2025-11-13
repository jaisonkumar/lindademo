import React from "react";
import { useNavigate } from "react-router-dom";
import {
  MessageSquare,
  FileText,
  Cpu,
  ArrowRight,
  Sparkles,
} from "lucide-react";

const ToolHub = ({ user }) => {
  const navigate = useNavigate();

  const tools = [
    {
      name: "Linda AI Assistant",
      description: "Chat, query, and analyze your datasets with smart AI-driven insights.",
      path: "/chat",
      color: "from-emerald-500/20 to-emerald-400/10 border-emerald-500/40",
      icon: <MessageSquare className="w-8 h-8 text-emerald-400" />,
    },
    {
      name: "Policy Comparator",
      description: "Upload two policy PDFs and get a clean, AI-generated difference report.",
      path: "/policy-comparator",
      color: "from-indigo-500/20 to-indigo-400/10 border-indigo-500/40",
      icon: <FileText className="w-8 h-8 text-indigo-400" />,
    },
    {
      name: "HuggingFace Tools",
      description: "Run sentiment, summarization, and translation models on your text.",
      path: "/huggingface-tools",
      color: "from-yellow-500/20 to-yellow-400/10 border-yellow-500/40",
      icon: <Cpu className="w-8 h-8 text-yellow-400" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#0e0e16] text-gray-100 px-8 py-12 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/5 via-transparent to-indigo-500/5 blur-3xl opacity-30 pointer-events-none"></div>

      {/* Header */}
      <div className="flex justify-between items-center mb-12 relative z-10">
        <div>
          <h1 className="text-3xl font-bold text-emerald-400 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-emerald-400 animate-pulse" />
            Tool Hub
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Explore AI-powered utilities crafted for productivity & intelligence.
          </p>
        </div>
        <div className="text-sm text-gray-500 border border-gray-700 px-4 py-2 rounded-xl bg-[#1a1a25]/60">
          Logged in as <span className="text-emerald-400">{user?.username}</span>
          {user?.is_superuser && <span className="text-gray-400"> (Admin)</span>}
        </div>
      </div>

      {/* Tool Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 relative z-10">
        {tools.map((tool, idx) => (
          <div
            key={idx}
            onClick={() => navigate(tool.path)}
            className={`
              group cursor-pointer border rounded-2xl p-6 transition-all duration-500
              bg-gradient-to-br ${tool.color}
              hover:scale-105 hover:shadow-[0_0_25px_-5px_rgba(16,185,129,0.4)]
              border-gray-700/50 relative overflow-hidden
            `}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-[#11111a]/40 to-transparent opacity-60 group-hover:opacity-90 transition duration-500"></div>

            <div className="relative z-10 flex flex-col justify-between h-full">
              <div className="flex items-center justify-between mb-6">
                <div className="p-3 rounded-xl bg-[#1a1b2e] group-hover:bg-[#202135] transition duration-300">
                  {tool.icon}
                </div>
                <ArrowRight className="w-6 h-6 text-gray-500 group-hover:text-emerald-400 transition-transform duration-300 group-hover:translate-x-1" />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-gray-100 mb-2">
                  {tool.name}
                </h2>
                <p className="text-sm text-gray-400 leading-relaxed">
                  {tool.description}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Footer note */}
      <div className="mt-16 text-center text-sm text-gray-500 relative z-10">
        Built with <span className="text-emerald-400 font-medium">Linda AI</span> · Empowering smarter workflows ⚡
      </div>
    </div>
  );
};

export default ToolHub;
