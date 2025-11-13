import React, { useState } from "react";
import axios from "axios";

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await axios.post("http://localhost:8000/users/login/", {
        username,
        password,
      });
      onLogin(res.data);
    } catch (error) {
      if (error.response?.data?.error) {
        setError(error.response.data.error);
      } else {
        setError("Invalid username or password");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d0d0d] text-gray-100 flex items-center justify-center">
      <div className="w-full max-w-md bg-[#1a1a1a] rounded-2xl shadow-[0_0_15px_rgba(0,0,0,0.5)] border border-gray-800 p-8 space-y-8">

        {/* Header (ChatGPT-like bubble) */}
        <div className="flex justify-center mb-4">
          <div className="bg-[#2a2a2a] text-gray-200 px-5 py-3 rounded-full text-center font-semibold shadow-inner border border-gray-700">
            Welcome Back 👋
          </div>
        </div>

        {/* Error bubble */}
        {error && (
          <div className="bg-[#3b1d1d] border border-red-700 text-red-300 px-4 py-3 rounded-xl text-center font-medium shadow-md">
            {error}
          </div>
        )}

        {/* Chat-style container */}
        <div className="space-y-5">
          <div className="bg-[#202123] p-5 rounded-2xl shadow-inner">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="username"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  Username
                </label>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Type your username..."
                  required
                  autoComplete="username"
                  className="w-full px-4 py-3 rounded-lg bg-[#343541] border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                  className="w-full px-4 py-3 rounded-lg bg-[#343541] border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-lg bg-emerald-600 font-semibold text-white hover:bg-emerald-500 active:scale-[0.97] transition transform disabled:opacity-60 disabled:cursor-not-allowed shadow-[0_0_10px_rgba(16,185,129,0.3)]"
              >
                {loading ? "Logging in..." : "Login"}
              </button>
            </form>
          </div>

          {/* Footer bubble */}
          <div className="text-center text-sm text-gray-400">
            Need an account?{" "}
            <a
              href="#"
              className="text-emerald-400 hover:underline hover:text-emerald-300 transition"
            >
              Sign up
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
