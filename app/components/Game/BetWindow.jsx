"use client";

import { useRouter } from "next/navigation";
import React, { useState, useEffect } from "react";
import { GiExitDoor } from "react-icons/gi";
import ChallangeWindow from "./ChallangeWindow";
import SelectionWindow from "./SelectionWindow";

const BetWindow = () => {
  const router = useRouter();

  const [players, setPlayers] = useState([]);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [bet, setBet] = useState(0);
  const [pot, setPot] = useState(0);
  const [minBet, setMinBet] = useState(0);

  const currentPlayer = players[currentPlayerIndex];

  const [showMode, setShowMode] = useState(false);
  const [showPlayerIndex, setShowPlayerIndex] = useState(0);
  const [showWinnerSelect, setShowWinnerSelect] = useState(false);
  const [acceptedPlayers, setAcceptedPlayers] = useState([]);

  const [roundStarter, setRoundStarter] = useState(0);

  // Load players from LocalStorage
  useEffect(() => {
    const fetchData = async () => {
      const saved = JSON.parse(localStorage.getItem("tpp_data"));
      if (saved?.players) {
        // Normalize types + defaults
        const normalized = saved.players.map((p) => ({
          ...p,
          balance: Number(p.balance ?? 0),
          isActive: p.isActive !== false, // default true
          hasAcceptedShow: p.hasAcceptedShow === true,
          currentRoundBet: Number(p.currentRoundBet ?? 0),
        }));

        setPlayers(normalized);
        setPot(Number(saved.pot ?? 0));
        setMinBet(Number(saved.minBet ?? 0));
        setBet(Number(saved.minBet ?? 0)); // start input at minBet
      } else {
        router.push("/");
      }
    };

    fetchData();
  }, [router]);

  // checkWinner: accepts optional playersList (so we can pass updated immediately)
  const checkWinner = (playersList = players) => {
    const activePlayers = playersList.filter((p) => p.isActive);

    // If only one player remains, that player is the winner
    if (activePlayers.length === 1) {
      const winner = activePlayers[0];

      const updatedBalances = playersList.map((p) =>
        p.name === winner.name
          ? { ...p, balance: p.balance + pot } // add pot to winner
          : p
      );

      // Now reset everything for a new round
      const resetPlayers = updatedBalances.map((p) => ({
        ...p,
        isActive: true,
        hasAcceptedShow: false,
        currentRoundBet: 0,
      }));

      // Save reset values to React state
      setPlayers(resetPlayers);
      setPot(0);
      setMinBet(0);
      setBet(0);
      setCurrentPlayerIndex(0);

      // Persist to localStorage
      const saved = JSON.parse(localStorage.getItem("tpp_data")) || {};
      saved.players = resetPlayers;
      saved.pot = 0;
      saved.minBet = 0;

      localStorage.setItem("tpp_data", JSON.stringify(saved));

      // Optional: Notify winner
      setTimeout(() => {
        alert(`🎉 ${winner.name} wins ₹${pot}! The round will restart.`);
      }, 50);

      return;
    }
  };

  // Move to next ACTIVE player. Accepts optional playersList and currentIndex to use updated arrays.
  const goToNextPlayer = (
    playersList = players,
    currIndex = currentPlayerIndex
  ) => {
    if (!playersList.length) return;

    const activePlayers = playersList.filter((p) => p.isActive);
    if (activePlayers.length <= 1) {
      // winner handled by checkWinner
      checkWinner(playersList);
      return;
    }

    // find next active after currIndex
    let next = currIndex;
    for (let i = 0; i < playersList.length; i++) {
      next = (next + 1) % playersList.length;
      if (playersList[next].isActive) {
        if (next === roundStarter) {
          setMinBet((prev) => prev * 2);
          // setBet((prev) => prev * 2);

          // update localStorage too
          const saved = JSON.parse(localStorage.getItem("tpp_data")) || {};
          saved.minBet = minBet * 2;
          localStorage.setItem("tpp_data", JSON.stringify(saved));
        }

        setCurrentPlayerIndex(next);
        return;
      }
    }
  };

  // Confirm the bet
  const confirmBet = () => {
    if (bet <= 0) {
      alert("Bet must be greater than 0");
      return;
    }
    if (bet < minBet) {
      alert("Bet must be greater than " + minBet);
      return;
    }

    if (bet > currentPlayer.balance) {
      alert("Insufficient balance");
      return;
    }

    // If this is the first bet of the round:
    if (pot === 0) {
      setRoundStarter(currentPlayerIndex);
    }

    let updated = players.map((p, idx) =>
      idx === currentPlayerIndex
        ? {
            ...p,
            balance: Number(p.balance) - Number(bet),
            currentRoundBet: Number(p.currentRoundBet ?? 0) + Number(bet),
          }
        : p
    );

    const newMinBet = Number(bet);
    const newPot = Number(pot) + Number(bet);

    // update React state
    setMinBet(newMinBet);
    setPot(newPot);
    setPlayers(updated);

    // persist using computed values (avoids stale-state)
    const saved = JSON.parse(localStorage.getItem("tpp_data")) || {};
    saved.players = updated;
    saved.pot = newPot;
    saved.minBet = newMinBet;
    localStorage.setItem("tpp_data", JSON.stringify(saved));

    // set bet input to newMinBet (not stale value)
    setBet(newMinBet);

    // move to next player using updated array
    goToNextPlayer(updated, currentPlayerIndex);
  };

  // Double the bet
  const doubleBet = () => {
    // if bet is 0, set to minBet (or 1)
    setBet((b) => {
      const base = Number(b) || Number(minBet) || 1;
      return base * 2;
    });
  };

  // Stop Betting (packing)
  const stopBet = () => {
    const updated = players.map((p, idx) =>
      idx === currentPlayerIndex ? { ...p, isActive: false } : p
    );

    setPlayers(updated);

    // Persist immediately
    const saved = JSON.parse(localStorage.getItem("tpp_data")) || {};
    saved.players = updated;
    localStorage.setItem("tpp_data", JSON.stringify(saved));

    // check winner immediately with updated list
    checkWinner(updated);

    // go to next active player using updated players
    goToNextPlayer(updated, currentPlayerIndex);
  };

  // Challenge for show
  const challenge = () => {
    if (bet <= 0) {
      alert("Bet must be greater than 0");
      return;
    }
    if (bet < minBet) {
      alert("Bet must be greater than " + minBet);
      return;
    }
    if (bet > currentPlayer.balance) {
      alert("Insufficient balance");
      return;
    }

    const saved = JSON.parse(localStorage.getItem("tpp_data")) || {};

    let updated = players.map((p, idx) =>
      idx === currentPlayerIndex
        ? { ...p, balance: p.balance - bet, hasAcceptedShow: true }
        : p
    );

    setPlayers(updated);
    saved.players = updated;
    // localStorage.setItem("tpp_data", JSON.stringify(saved));

    const newMinBet = Number(bet);
    const newPot = Number(pot) + Number(bet);
    setMinBet(newMinBet);
    setPot(newPot);

    saved.minBet = newMinBet;
    saved.pot = newPot;
    localStorage.setItem("tpp_data", JSON.stringify(saved));

    // Challenger must be included in acceptedPlayers from start
    setAcceptedPlayers([updated[currentPlayerIndex]]);

    // Find next ACTIVE player after challenger
    let next = currentPlayerIndex;
    for (let i = 0; i < players.length; i++) {
      next = (next + 1) % players.length;
      if (players[next].isActive) break;
    }

    setShowPlayerIndex(next);
    setShowMode(true); // open challenge popup
  };

  // Handle reject challenge
  const handleReject = () => {
    let updated = [...players];

    // Rejecting player -> out of the round
    updated[showPlayerIndex].isActive = false;

    setPlayers(updated);

    // Save to localStorage
    const saved = JSON.parse(localStorage.getItem("tpp_data")) || {};
    saved.players = updated;
    localStorage.setItem("tpp_data", JSON.stringify(saved));

    const challenger = updated[currentPlayerIndex];
    const activePlayers = updated.filter((p) => p.isActive);

    // If only challenger remains → challenger wins immediately (same as accept flow end)
    if (
      activePlayers.length === 1 &&
      activePlayers[0].name === challenger.name
    ) {
      const finalPlayers = updated.map((p) =>
        p.name === challenger.name ? { ...p, balance: p.balance + pot } : p
      );

      const resetPlayers = finalPlayers.map((p) => ({
        ...p,
        isActive: true,
        hasAcceptedShow: false,
        currentRoundBet: 0,
      }));

      alert(`🎉 ${challenger.name} wins ₹${pot}! The round will restart.`);

      // update state & storage
      setPlayers(resetPlayers);
      setPot(0);
      setMinBet(0);
      setBet(0);
      setCurrentPlayerIndex(0);
      setShowMode(false);
      setAcceptedPlayers([]); // clear accepted list as round ends

      saved.players = resetPlayers;
      saved.pot = 0;
      saved.minBet = 0;
      localStorage.setItem("tpp_data", JSON.stringify(saved));
      return;
    }

    // Find next active player using the UPDATED array
    let next = showPlayerIndex;
    let foundNext = false;
    for (let i = 0; i < updated.length; i++) {
      next = (next + 1) % updated.length;
      if (updated[next].isActive) {
        foundNext = true;
        break;
      }
    }

    // If no next OR next is challenger → we finished asking everyone; open winner selection
    if (!foundNext || next === currentPlayerIndex) {
      setShowMode(false);
      setShowWinnerSelect(true);
      return;
    }

    //  Otherwise ask the next player
    setShowPlayerIndex(next);
  };

  // Handle accept challenge
  const handleAccept = () => {
    if (bet <= 0) {
      alert("Bet must be greater than 0");
      return;
    }
    if (bet < minBet) {
      alert("Bet must be greater than " + minBet);
      return;
    }
    if (bet > players[showPlayerIndex].balance) {
      alert("Insufficient balance");
      return;
    }

    let updated = [...players];

    // Deduct amount from accepting player
    updated[showPlayerIndex].balance -= bet;
    updated[showPlayerIndex].hasAcceptedShow = true;

    // Update pot
    const newPot = pot + Number(bet);
    setPot(newPot);

    // Save players
    setPlayers(updated);

    // Update accepted players list
    const newAcceptedList = [...acceptedPlayers, updated[showPlayerIndex]];
    setAcceptedPlayers(newAcceptedList);

    // Save to localStorage
    const saved = JSON.parse(localStorage.getItem("tpp_data")) || {};
    saved.players = updated;
    saved.pot = newPot;
    localStorage.setItem("tpp_data", JSON.stringify(saved));

    // Next possible player
    let next = showPlayerIndex;
    let foundNext = false;
    for (let i = 0; i < updated.length; i++) {
      next = (next + 1) % updated.length;
      if (updated[next].isActive) {
        foundNext = true;
        break;
      }
    }

    // If nobody remaining to ask → go to winner selection
    if (!foundNext || next === currentPlayerIndex) {
      setShowMode(false);
      setShowWinnerSelect(true);
      return;
    }

    // Ask next player
    setShowPlayerIndex(next);
  };

  // Select winner logic
  const handleWinnerConfirm = (winnerName) => {
    let updated = players.map((p) =>
      p.name === winnerName ? { ...p, balance: p.balance + pot } : p
    );

    // Reset players for new round
    const resetPlayers = updated.map((p) => ({
      ...p,
      isActive: true,
      hasAcceptedShow: false,
      currentRoundBet: 0,
    }));

    setPlayers(resetPlayers);
    setPot(0);
    setMinBet(0);
    setBet(0);
    setCurrentPlayerIndex(0);
    setShowWinnerSelect(false);

    // CLEAR ACCEPTED LIST HERE
    setAcceptedPlayers([]);

    alert(`🎉 ${winnerName} wins ₹${pot}!`);

    // Save to storage
    const saved = JSON.parse(localStorage.getItem("tpp_data")) || {};
    saved.players = resetPlayers;
    saved.pot = 0;
    saved.minBet = 0;
    localStorage.setItem("tpp_data", JSON.stringify(saved));
  };

  const handleExit = () => {
    localStorage.removeItem("tpp_data");
    router.push("/");
  };

  if (!currentPlayer) {
    return (
      <div className="text-white text-3xl min-h-screen flex justify-center items-center">
        Loading...
      </div>
    );
  }

  return (
    <>
      {showMode && (
        <ChallangeWindow
          players={players}
          setPlayers={setPlayers}
          onClose={() => setShowMode(false)}
          showPlayerIndex={showPlayerIndex}
          setShowPlayerIndex={setShowPlayerIndex}
          challengerIndex={currentPlayerIndex}
          amount={bet}
          pot={pot}
          onAccept={handleAccept}
          onReject={handleReject}
        />
      )}

      {showWinnerSelect && (
        <SelectionWindow
          acceptedPlayers={acceptedPlayers}
          onConfirm={handleWinnerConfirm}
          onCancel={() => setShowWinnerSelect(false)}
        />
      )}

      <div className=" p-6 sm:p-10 flex flex-col items-center justify-center">
        <h1 className=" text-4xl sm:text-5xl font-bold text-shadow-gray-300 mb-4 sm:mb-10">
          <span className=" text-5xl">🂡</span> 𝖯𝗅𝖺𝗒 3 𝖯𝖺𝗍𝗍𝗂{" "}
          <span className=" text-5xl">🂡</span>
        </h1>

        {/* <h1 className=" mt-10 text-3xl sm:text-4xl font-bold text-shadow-gray-300">
          💸 𝐓𝐨𝐭𝐚𝐥 𝐏𝐨𝐭: ₹{pot}
        </h1> */}

        <table className="w-[320px] sm:w-[600px] border border-slate-600 bg-[#181818] rounded-lg overflow-hidden border-separate border-spacing-0">
          <thead>
            <tr>
              <th
                colSpan={2}
                className="text-lg text-white font-semibold py-3 border-b border-slate-700"
              >
                💸 𝐓𝐨𝐭𝐚𝐥 𝐏𝐨𝐭: ₹{pot}
              </th>
            </tr>
            <tr className="bg-[#202020]">
              <th className="text-gray-300 py-2 border-b border-[#333]">
                Player
              </th>
              <th className="text-gray-300 py-2 border-b border-[#333]">
                Balance
              </th>
            </tr>
          </thead>

          <tbody>
            {players.map((p, idx) => (
              <tr
                key={idx}
                className="text-center hover:bg-[#252525] transition-colors"
              >
                <td className="py-2 text-white border-b border-[#333]">
                  {p.name}
                </td>
                <td className="py-2 text-white border-b border-[#333]">
                  ₹{p.balance}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div
          style={{ backgroundImage: "url('/images/card-bet.jpg')" }}
          className=" mt-4 bg-cover"
        >
          <div className=" w-[320px] sm:w-[600px] h-[350px] sm:h-[380px] relative flex flex-col items-center gap-8 border border-slate-400 rounded-lg p-4">
            {/* Exit */}
            <GiExitDoor
              onClick={handleExit}
              className="absolute top-2 left-2 text-2xl cursor-pointer"
            />

            <div className=" text-xl sm:text-3xl font-bold text-shadow-gray-300">
              <span className=" text-[#41d25e]">{currentPlayer?.name}</span>
              &#39; s Move 💰
            </div>

            <div>
              <div className=" text-center mb-2 font-bold">
                Minimum Bet: ₹{minBet}
              </div>
              <div className=" flex gap-2">
                <button
                  className=" px-4 py-2 border border-gray-500 text-gray-300 rounded-lg hover:bg-gray-800 transition cursor-pointer"
                  onClick={() => {
                    bet > 0 && setBet(Number(bet) - 1);
                  }}
                >
                  -
                </button>

                <input
                  type="number"
                  placeholder="Initial amount"
                  className=" w-52 px-4 py-2 rounded-lg bg-[#1a1a1a] text-white border border-[#444] outline-none transition-all duration-300 focus:border-gray-200 placeholder:text-gray-500 placeholder:opacity-45  "
                  value={bet}
                  onChange={(e) => setBet(e.target.value)}
                />

                <button
                  className=" px-4 py-2 border border-gray-500 text-gray-300 rounded-lg hover:bg-gray-800 transition cursor-pointer"
                  onClick={() => {
                    setBet(Number(bet) + 1);
                  }}
                >
                  +
                </button>
              </div>
            </div>

            <div className=" flex gap-6">
              <button
                className=" px-4 py-2 border border-gray-500 text-gray-300 rounded-lg hover:bg-gray-800 transition cursor-pointer"
                onClick={doubleBet}
              >
                Double
              </button>
              <button
                className=" px-4 py-2 border border-gray-500 text-gray-300 rounded-lg hover:bg-gray-800 transition cursor-pointer"
                onClick={challenge}
              >
                Challange
              </button>
              <button
                className=" px-4 py-2 border border-gray-500 text-gray-300 rounded-lg hover:bg-gray-800 transition cursor-pointer"
                onClick={stopBet}
              >
                Stop
              </button>
            </div>

            <button
              className=" px-8 py-2 w-[300px] rounded-lg bg-[#1a1a1a] text-white border border-[#444] outline-none transition-all duration-300 hover:bg-[#333] hover:border-[#666] focus:border-gray-200 cursor-pointer "
              onClick={confirmBet}
            >
              Confirm
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default BetWindow;
