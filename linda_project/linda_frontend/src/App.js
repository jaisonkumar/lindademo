import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import ChatScreen from './components/ChatScreen';
import Dashboard from './components/Dashboard';
import Login from './components/Login';
import ToolHub from "./pages/ToolHub";
import PolicyComparator from "./pages/PolicyComparator";
import HuggingFaceTools from "./pages/HuggingFaceTools";

const AppContent = () => {
  const [user, setUser] = useState(null);
  const [showDashboard, setShowDashboard] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    setShowDashboard(false);
    navigate('/'); // go back to login
  };

  if (!user) {
    return (
      <Login
        onLogin={(u) => {
          setUser(u);
          localStorage.setItem('user', JSON.stringify(u));
          navigate('/toolhub'); // redirect to ToolHub after login
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0e0e16] text-white flex flex-col">
      {/* Header */}
      <header className="bg-[#1a1b2e] px-6 py-3 flex justify-between items-center border-b border-gray-700 shadow-md">
        <h1
          onClick={() => navigate('/toolhub')}
          className="text-lg font-semibold tracking-wide cursor-pointer hover:text-emerald-400"
        >
          Linda AI Platform
        </h1>
        <div className="flex items-center gap-3">
          {user.is_superuser && (
            <button
              onClick={() => navigate(showDashboard ? '/toolhub' : '/dashboard')}
              className="px-4 py-2 bg-[#2a2b45] hover:bg-[#3a3b5e] transition-all duration-200 rounded-lg text-sm font-medium border border-gray-700"
            >
              {showDashboard ? 'Hide Dashboard' : 'Show Dashboard'}
            </button>
          )}
          <button
            onClick={logout}
            className="px-4 py-2 bg-[#ff4c4c] hover:bg-[#ff6666] transition-all duration-200 rounded-lg text-sm font-medium"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Routes */}
      <main className="flex-1 overflow-auto">
        <Routes>
          <Route path="/toolhub" element={<ToolHub user={user} />} />
          <Route path="/dashboard" element={<Dashboard user={user} />} />
          <Route path="/chat" element={<ChatScreen user={user} />} />
          <Route path="/policy-comparator" element={<PolicyComparator user={user} />} />
          <Route path="/huggingface-tools" element={<HuggingFaceTools user={user} />} />
        </Routes>
      </main>
    </div>
  );
};

const App = () => (
  <Router>
    <AppContent />
  </Router>
);

export default App;
