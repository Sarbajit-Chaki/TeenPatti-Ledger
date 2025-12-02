"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

const Form = () => {
  const [amount, setAmount] = useState("");
  const [numPlayers, setNumPlayers] = useState("");
  const [playerNames, setPlayerNames] = useState([]);

  const router = useRouter();

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "amount") {
      setAmount(value);
    } else if (name === "players") {
      setNumPlayers(value);

      const num = Number(value);

      if (num >= 3 && num <= 6) {
        setPlayerNames(Array(num).fill(""));
      } else {
        setPlayerNames([]);
      }
    }
  };

  const handleNameChange = (i, name) => {
    setPlayerNames((prevNames) => {
      const updatedNames = [...prevNames];
      updatedNames[i] = name;
      return updatedNames;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!amount || Number(amount) <= 0 || Number(amount) > 1000000) {
      alert("Enter a valid amount");
      return;
    }

    if (playerNames.length < 3 || playerNames.length > 6) {
      alert("Please enter between 2–6 players");
      return;
    }

    if (playerNames.some((n) => n.trim() === "")) {
      alert("All player names must be filled");
      return;
    }

    // code for each players names length should not be greater that 8 words
    if (playerNames.some((n) => n.length > 8)) {
      alert("Each player name should not be greater than 8 words");
      return;
    }


    const players = playerNames.map((name) => ({
      name,
      balance: Number(amount),
      isActive: true,
      hasAcceptedShow: false,
    }));

    const data = {
      pot: 0,
      minBet: 0,
      amount,
      numPlayers,
      players,
    };

    console.log(data);

    localStorage.setItem("tpp_data", JSON.stringify(data));

    router.push("/game");

    // reset form
    setAmount("");
    setNumPlayers("");
    setPlayerNames([]);
  };

  return (
    <>
      <div
        style={{ backgroundImage: "url('/images/card-home.jpg')" }}
        className=" min-h-screen p-6 sm:p-10 flex flex-col items-center bg-contain "
      >
        <div className=" flex items-center gap-3">
          <h1 className=" text-4xl sm:text-5xl font-extrabold bg-linear-to-br from-red-500 via-white to-red-300 bg-clip-text text-transparent drop-shadow-[0_0_6px_rgba(255,255,255,0.3)]">
            𝕋𝕖𝕖𝕟 ℙ𝕒𝕥𝕥𝕚 𝕃𝕖𝕕𝕘𝕖𝕣
          </h1>
        </div>

        <div className=" mt-16">
          <div className=" mb-4">
            <input
              type="number"
              placeholder="Number of players (3-6)"
              className=" w-72 px-4 py-2 rounded-lg bg-[#1a1a1a] text-white border border-[#444] outline-none transition-all duration-300 focus:border-gray-200 placeholder:text-[#bd9999]   "
              name="players"
              max={6}
              min={2}
              value={numPlayers}
              onChange={handleChange}
            />
          </div>

          <div className=" mb-4">
            <input
              type="number"
              placeholder="Initial amount"
              className=" w-72 px-4 py-2 rounded-lg bg-[#1a1a1a] text-white border border-[#444] outline-none transition-all duration-300 focus:border-gray-200 placeholder:text-[#bd9999]  "
              name="amount"
              value={amount}
              onChange={handleChange}
            />
          </div>

          {playerNames.map((name, index) => (
            <div className=" mb-4" key={index}>
              <input
                type="text"
                placeholder={`Player ${index + 1} name`}
                className=" w-72 px-4 py-2 rounded-lg bg-[#1a1a1a] text-white border border-[#444] outline-none transition-all duration-500 ease-in-out focus:border-gray-200 placeholder:text-[#bd9999]  "
                value={name}
                onChange={(e) => handleNameChange(index, e.target.value)}
              />
            </div>
          ))}
        </div>

        <button
          className=" px-8 py-2 rounded-lg bg-[#1a1a1a] text-white border border-[#444] outline-none transition-all duration-300 hover:bg-[#333] hover:border-[#666] focus:border-gray-200 cursor-pointer "
          onClick={handleSubmit}
        >
          Start Game
        </button>
      </div>
    </>
  );
};

export default Form;
