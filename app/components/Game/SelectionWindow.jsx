import React, { useState } from "react";

const SelectionWindow = ({ acceptedPlayers, onConfirm, onCancel }) => {
  const [selectedWinner, setSelectedWinner] = useState("");

  return (
    <>
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="w-[300px] sm:w-[500px] bg-[#181818] border border-gray-600 rounded-xl p-6 shadow-2xl">
          <div className=" text-2xl text-center">🏆</div>
          <h2 className="text-2xl font-bold text-white text-center mb-4">
            Select Round Winner
          </h2>

          <p className="text-gray-300 text-center mb-6">
            Compare cards and choose the winner from accepted players
          </p>

          {/* SELECT INPUT */}
          <div className="flex flex-col gap-2 mb-6">
            <label className="text-gray-300">Choose Winner:</label>

            <select
              className="bg-[#1f1f1f] text-white border border-gray-500 rounded-lg px-4 py-2 outline-none"
              value={selectedWinner}
              onChange={(e) => setSelectedWinner(e.target.value)}
            >
              <option value="">-- Select Winner --</option>

              {acceptedPlayers.map((p, idx) => (
                <option key={idx} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* BUTTONS */}
          <div className="flex justify-center gap-4">
            <button
              className="px-4 py-2 rounded-lg border border-gray-500 text-gray-300 hover:bg-gray-800 transition"
              onClick={onCancel}
            >
              Cancel
            </button>

            <button
              className="px-4 py-2 rounded-lg border border-gray-500 text-gray-300 hover:bg-gray-800 transition"
              disabled={!selectedWinner}
              onClick={() => onConfirm(selectedWinner)}
            >
              Confirm Winner
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default SelectionWindow;
