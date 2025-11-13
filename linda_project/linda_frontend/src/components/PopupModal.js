import React from "react";

const PopupModal = ({ show, title, message, onClose, type = "success" }) => {
  if (!show) return null;

  const color =
    type === "success"
      ? "from-emerald-600 to-emerald-500"
      : type === "error"
      ? "from-red-600 to-red-500"
      : "from-yellow-500 to-yellow-400";

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex justify-center items-center z-50">
      <div className="bg-[#111] border border-gray-700 rounded-2xl shadow-2xl w-[90%] sm:w-[420px] p-6 text-gray-200 relative animate-fade-in">
        <h2 className={`text-xl font-bold mb-3 text-center bg-clip-text text-transparent bg-gradient-to-r ${color}`}>
          {title}
        </h2>
        <p className="text-sm text-gray-400 text-center mb-6 whitespace-pre-line">{message}</p>
        <div className="flex justify-center">
          <button
            onClick={onClose}
            className={`bg-gradient-to-r ${color} hover:opacity-90 text-black font-medium px-4 py-2 rounded-xl`}
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};

export default PopupModal;
