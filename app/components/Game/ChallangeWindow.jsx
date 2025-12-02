import React from "react";

const ChallangeWindow = ({
  players,
  setPlayers,
  onClose,
  showPlayerIndex,
  setShowPlayerIndex,
  challengerIndex,
  amount,
  pot,
  onAccept,
  onReject,
}) => {
  const challenger = players[challengerIndex];
  const askedPlayer = players[showPlayerIndex];

  if (!askedPlayer) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-[#1a1a1a] border border-gray-600 rounded-xl w-[310px] sm:w-[420px] p-6 text-center shadow-xl">
          <div className="text-center text-xl font-bold">
            💸 Total Pot: ₹{pot}<br />
            ⚔️ {challenger.name} challenged {askedPlayer.name} with ₹{amount}
          </div>

          <div className="flex justify-center gap-4 mt-4">
            {/* ACCEPT */}
            <button onClick={onAccept} className="px-5 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg shadow-md transition cursor-pointer">
              Show
            </button>

            {/* REJECT */}
            <button onClick={onReject} className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg shadow-md transition cursor-pointer">
              Fold
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ChallangeWindow;
