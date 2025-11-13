import React, { useEffect, useState } from "react";
import api from "../api";
import PopupModal from "../components/PopupModal";
const Dashboard = ({ user }) => {
  const [logs, setLogs] = useState([]);
  const [popup, setPopup] = useState({ show: false, title: "", message: "", type: "success" });
  const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);
  const [showAllLogs, setShowAllLogs] = useState(false);
  const [newUser, setNewUser] = useState({ username: "", password: "", role: "user" });
  const [pendingPremiums, setPendingPremiums] = useState([]);

  useEffect(() => {
    if (!user?.access) {
      setError("User token missing. Please log in.");
      return;
    }

    setError(null);
    const config = {
      headers: { Authorization: `Bearer ${user.access}` },
    };

    api
      .get("/api/logs/", config)
      .then((res) => setLogs(res.data))
      .catch((err) => {
        console.error("Logs fetch error:", err.response || err.message || err);
        setError("Failed to fetch logs.");
      });

    api
  .get("/api/users/", config)
  .then((res) => {
    setUsers(res.data);
    setPendingPremiums(res.data.filter((u) => u.premium_requested));
  })
      
      .catch((err) => {
        console.error("Users fetch error:", err.response || err.message || err);
        setError("Failed to fetch users.");
      });
  }, [user]);

  return (
    <div className="min-h-screen bg-[#0d0d0d] text-gray-200 px-6 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8 border-b border-gray-800 pb-4">
        <h2 className="text-2xl font-bold text-emerald-400">
          🛠️ Admin Dashboard
        </h2>
        <span className="text-sm text-gray-500">
          Logged in as <span className="text-emerald-400">{user?.username}</span>
        </span>
      </div>

      {/* Error message */}
      {error && (
        <div className="mb-6 bg-red-900/40 border border-red-600 text-red-300 px-4 py-3 rounded-xl shadow-md">
          {error}
        </div>
      )}
      {user?.is_superuser && (
  <div className="mb-10 bg-[#1a1a1a] border border-gray-700 rounded-2xl p-5 shadow-lg">
    <h3 className="text-lg font-semibold mb-3 text-emerald-300">Create New User</h3>
    <div className="flex flex-wrap gap-3">
      <input
        type="text"
        placeholder="Username"
        className="bg-[#2a2b32] text-gray-200 rounded-lg px-3 py-2"
        value={newUser.username}
        onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
      />
      <input
        type="password"
        placeholder="Password"
        className="bg-[#2a2b32] text-gray-200 rounded-lg px-3 py-2"
        value={newUser.password}
        onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
      />
      <select
        value={newUser.role}
        onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
        className="bg-[#2a2b32] text-gray-200 rounded-lg px-3 py-2"
      >
        <option value="user">User</option>
        <option value="premium">Premium</option>
        <option value="admin">Admin</option>
      </select>
      <button
        onClick={async () => {
          try {
            await api.post("/api/admin/create-user/", newUser, {
              headers: { Authorization: `Bearer ${user.access}` },
            });
            setPopup({ show: true, title: "User Created", message: "✅ User created successfully!", type: "success" });

            window.location.reload();
          } catch (err) {
            setPopup({ show: true, title: "Error", message: "❌ Failed to create user.", type: "error" });

          }
        }}
        className="bg-emerald-600 hover:bg-emerald-500 px-4 py-2 rounded-lg text-white"
      >
        Create
      </button>
    </div>
  </div>
)}

      {/* Logs Section */}
      <div className="mb-10">
        <h3 className="text-lg font-semibold mb-3 text-emerald-300">
          Activity Logs
        </h3>

        <div className="overflow-x-auto bg-[#1a1a1a] rounded-2xl border border-gray-700 shadow-lg">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-[#222] text-gray-300">
                <th className="px-4 py-3 text-left font-medium">User</th>
                <th className="px-4 py-3 text-left font-medium">Query</th>
                <th className="px-4 py-3 text-left font-medium">Timestamp</th>
              </tr>
            </thead>
            <tbody>
  {logs.length > 0 ? (
    (showAllLogs ? logs : logs.slice(0, 5)).map((log) => (
      <tr
        key={log.id}
        className="border-t border-gray-800 hover:bg-[#2a2b32] transition"
      >
        <td className="px-4 py-3">{log.user}</td>
        <td className="px-4 py-3">{log.query}</td>
        <td className="px-4 py-3 text-gray-400">
          {new Date(log.timestamp).toLocaleString()}
        </td>
      </tr>
    ))
  ) : (
    <tr>
      <td colSpan="3" className="px-4 py-6 text-center text-gray-500">
        No logs found.
      </td>
    </tr>
  )}
</tbody>
          {logs.length > 5 && (
  <div className="text-center py-3">
    <button
      onClick={() => setShowAllLogs((prev) => !prev)}
      className="text-emerald-400 hover:text-emerald-300 underline text-sm"
    >
      {showAllLogs ? "Show Less" : `Show All (${logs.length})`}
    </button>
  </div>
)}

          </table>
        </div>
      </div>

      {/* Users Section */}
      <div>
        <h3 className="text-lg font-semibold mb-3 text-emerald-300">
          Registered Users
        </h3>

        <div className="bg-[#1a1a1a] rounded-2xl border border-gray-700 shadow-lg p-5">
          {users.length > 0 ? (
            <ul className="space-y-2">
              {users.map((u) => (
                <li
  key={u.id}
  className="flex justify-between bg-[#2a2b32] hover:bg-[#333] transition rounded-xl px-4 py-2 text-sm items-center"
>
  <div className="flex flex-col">
    <span className="text-gray-100 font-medium">{u.username}</span>
    {u.premium_requested && !u.is_premium && (
      <span className="text-yellow-400 text-xs mt-1 italic">Requested Premium</span>
    )}
  </div>
      <div className="text-xs text-gray-400 mt-1">
       Chats: <span className="text-emerald-400 font-medium">{u.chat_count || 0}</span> | 
       Queries: <span className="text-blue-400 font-medium">{u.query_count || 0}</span> | 
       Models: <span className="text-purple-400 font-medium">{u.model_count || 0}</span>
    </div>


  <div className="flex gap-4 items-center">
    <span
      className={`text-sm ${
        u.is_superuser
          ? "text-emerald-400"
          : u.is_premium
          ? "text-yellow-400"
          : "text-gray-400"
      }`}
    >
      {u.is_superuser ? "Admin" : u.is_premium ? "Premium" : "User"}
    </span>

    {user?.is_superuser && !u.is_superuser && (
      <>
        <button
          onClick={async () => {
            await api.post(`/api/admin/toggle-premium/${u.id}/`, {}, {
              headers: { Authorization: `Bearer ${user.access}` },
            });
            setPopup({ show: true, title: "User Created", message: "Updated premium status!", type: "success" });

            setUsers((prev) =>
  prev.map((usr) =>
    usr.id === u.id
      ? { ...usr, is_premium: !usr.is_premium, premium_requested: false }
      : usr
  )
);
setPendingPremiums((prev) => prev.filter((usr) => usr.id !== u.id));
          }}
          className="text-xs bg-yellow-500 hover:bg-yellow-400 text-black px-3 py-1 rounded-lg"
        >
          Toggle Premium
        </button>

        <button
          onClick={async () => {
            await api.delete(`/api/admin/delete-user/${u.id}/`, {
  headers: { Authorization: `Bearer ${user.access}` },
});
setPopup({ show: true, title: "Deleted", message: "User deleted successfully!", type: "success" });
setUsers((prev) => prev.filter((usr) => usr.id !== u.id));
setPendingPremiums((prev) => prev.filter((usr) => usr.id !== u.id));

          }}
          className="text-xs bg-red-600 hover:bg-red-500 px-3 py-1 rounded-lg text-white"
        >
          Delete
        </button>
      </>
    )}
  </div>
</li>



              ))}
              

            </ul>
          ) : (
            <p className="text-gray-500">No users found.</p>
          )}
        </div>
      </div>
      {user?.is_superuser && pendingPremiums.length > 0 && (
  <div className="mt-10 bg-[#1a1a1a] border border-gray-700 rounded-2xl p-5 shadow-lg">
    <h3 className="text-lg font-semibold mb-3 text-emerald-300">
      Pending Premium Requests
    </h3>
    <ul className="space-y-2">
      {pendingPremiums.map((u) => (
        <li
          key={u.id}
          className="flex justify-between bg-[#2a2b32] px-4 py-2 rounded-xl items-center"
        >
          <span>{u.username}</span>
          <div className="flex gap-3">
            <button
              onClick={async () => {
                await api.post(`/api/admin/toggle-premium/${u.id}/`, {}, { headers: { Authorization: `Bearer ${user.access}` } });
                setPopup({ show: true, title: "User Created", message: "Approved premium request!", type: "success" });

                setUsers((prev) =>
                prev.map((usr) =>
                  usr.id === u.id ? { ...usr, is_premium: !usr.is_premium, premium_requested: false } : usr
                )
              );
              setPendingPremiums((prev) => prev.filter((usr) => usr.id !== u.id));
              }}
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1 rounded-lg text-xs"
            >
              Approve
            </button>
            <button
  onClick={async () => {
    try {
      await api.post(
        `/api/admin/deny-premium/${u.id}/`,
        {},
        { headers: { Authorization: `Bearer ${user.access}` } }
      );
      setPopup({
        show: true,
        title: "Request Denied",
        message: "❌ Premium request denied successfully.",
        type: "error",
      });
      setUsers((prev) =>
  prev.map((usr) =>
    usr.id === u.id ? { ...usr, premium_requested: false } : usr
  )
);
setPendingPremiums((prev) => prev.filter((usr) => usr.id !== u.id));
    } catch (err) {
      setPopup({
        show: true,
        title: "Error",
        message: "Failed to deny premium request.",
        type: "error",
      });
    }
  }}
  className="bg-red-600 hover:bg-red-500 text-white px-3 py-1 rounded-lg text-xs"
>
  Deny
</button>

          </div>
        </li>
      ))}
    </ul>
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

export default Dashboard;
