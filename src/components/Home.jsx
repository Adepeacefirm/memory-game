import React, { useEffect, useMemo, useState, useRef } from "react";

const ICONS = [
  "🍎",
  "🍌",
  "🍇",
  "🍓",
  "🍒",
  "🍑",
  "🥝",
  "🍍",
  "🍉",
  "🍊",
  "🍋",
  "🍐",
  "🥥",
  "🥕",
  "🌽",
  "🥑",
  "🍔",
  "🍟",
  "🍕",
  "🥪",
  "🍩",
  "🍪",
  "🍫",
  "🍰",
  "🧁",
  "🍿",
  "🥨",
  "🥐",
  "🧀",
  "🥯",
  "🍝",
  "🍜",
  "🥟",
  "🍣",
  "🍛",
  "🍱",
];

const Home = () => {
  const [showStart, setShowStart] = useState(true);
  const [gridSize, setGridSize] = useState(4);
  const [theme, setTheme] = useState("numbers");
  const [players, setPlayers] = useState("1");
  const [showMenu, setShowMenu] = useState(false);

  const [tiles, setTiles] = useState([]);
  const [firstPick, setFirstPick] = useState(null);
  const [secondPick, setSecondPick] = useState(null);
  const [moves, setMoves] = useState(0);
  const [started, setStarted] = useState(false);
  const [time, setTime] = useState(0);
  const timerRef = useRef(null);
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [scores, setScores] = useState([]);
  const [isChecking, setIsChecking] = useState(false);
  const [showEndModal, setShowEndModal] = useState(false);

  const totalTiles = gridSize * gridSize;
  const totalPairs = totalTiles / 2;

  useEffect(() => {
    setScores(Array(players).fill(0));
    setCurrentPlayer(0);
  }, [players]);

  useEffect(() => {
    if (started) {
      timerRef.current = setInterval(() => {
        setTime((t) => t + 1);
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [started]);

  const createBoard = (size = gridSize, t = theme) => {
    const pairsNeeded = (size * size) / 2;
    let values = [];
    if (t === "icons") {
      values = ICONS.slice(0, pairsNeeded);
    } else {
      values = Array.from({ length: pairsNeeded }, (_, i) => String(i + 1));
    }
    const paired = [...values, ...values];

    for (let i = paired.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [paired[i], paired[j]] = [paired[j], paired[i]];
    }
    const created = paired.map((val, idx) => ({
      id: idx,
      value: val,
      revealed: false,
      matched: false,
    }));
    setTiles(created);
    setFirstPick(null);
    setSecondPick(null);
    setMoves(0);
    setTime(0);
    setStarted(false);
    clearInterval(timerRef.current);
    setShowEndModal(false);
    setScores(Array(players).fill(0));
    setCurrentPlayer(0);
  };

  const handleStart = () => {
    setShowStart(false);
    createBoard(gridSize, theme);
  };

  const handleRestart = () => {
    createBoard(gridSize, theme);
  };

  const handleNewGame = () => {
    setShowStart(true);
    setTiles([]);
    setShowEndModal(false);
    clearInterval(timerRef.current);
    setStarted(false);
    setTime(0);
  };

  useEffect(() => {
    if (tiles.length > 0) {
      const matchedCount = tiles.filter((t) => t.matched).length / 2;
      if (matchedCount === totalPairs && totalPairs > 0) {
        clearInterval(timerRef.current);
        setStarted(false);
        setShowEndModal(true);
      }
    }
  }, [tiles]);

  const handleTileClick = (tile) => {
    if (isChecking) return;
    if (tile.revealed || tile.matched) return;

    if (!started) setStarted(true);

    const newTiles = tiles.map((t) =>
      t.id === tile.id ? { ...t, revealed: true } : t
    );
    setTiles(newTiles);

    if (!firstPick) {
      setFirstPick(tile);
    } else if (!secondPick) {
      setSecondPick(tile);
      setIsChecking(true);

      setMoves((m) => m + 1);

      setTimeout(() => {
        const first = tiles.find((t) => t.id === firstPick.id);

        const firstVal = newTiles.find((t) => t.id === firstPick.id).value;
        const secondVal = newTiles.find((t) => t.id === tile.id).value;

        if (firstVal === secondVal) {
          const updated = newTiles.map((t) =>
            t.value === firstVal ? { ...t, matched: true } : t
          );
          setTiles(updated);

          if (players > 1) {
            setScores((s) => {
              const copy = [...s];
              copy[currentPlayer] = (copy[currentPlayer] || 0) + 1;
              return copy;
            });
          }
        } else {
          const hidden = newTiles.map((t) =>
            t.id === firstPick.id || t.id === tile.id
              ? { ...t, revealed: false }
              : t
          );
          setTiles(hidden);

          if (players > 1) {
            setCurrentPlayer((p) => (p + 1) % players);
          }
        }

        setFirstPick(null);
        setSecondPick(null);
        setIsChecking(false);
      }, 700);
    }
  };

  const formatTime = (s) => {
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  };

  const gridColsClass = useMemo(() => {
    return `grid-cols-${gridSize}`;
  }, [gridSize]);

  const tileLabel = (t) =>
    theme === "icons" ? `icon ${t.value}` : `number ${t.value}`;

  return (
    <div className="bg-blue950 min-h-screen">
      {showStart ? (
        <div>
          <header className="flex justify-center py-10">
            <svg
              className="text-white"
              width="150"
              height="28"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M6.08 21V10.64c0-1.733.287-3.053.86-3.96s1.487-1.36 2.74-1.36c.96 0 1.647.233 2.06.7.413.467.667 1.087.76 1.86.093.773.14 1.627.14 2.56V21h6.12V10.52c0-1.733.28-3.033.84-3.9.56-.867 1.453-1.3 2.68-1.3.987 0 1.693.233 2.12.7.427.467.693 1.087.8 1.86.107.773.16 1.627.16 2.56V21h6.08V8.92c0-2.693-.48-4.753-1.44-6.18C29.04 1.313 27.293.6 24.76.6c-1.387 0-2.673.28-3.86.84a7.44 7.44 0 0 0-2.94 2.48c-.453-1.093-1.153-1.92-2.1-2.48C14.913.88 13.653.6 12.08.6c-1.467 0-2.72.347-3.76 1.04-1.04.693-1.787 1.413-2.24 2.16l-.76-2.64H0V21h6.08Zm39.2.48c1.627 0 3.22-.36 4.78-1.08 1.56-.72 2.86-1.84 3.9-3.36l-4.84-1.76c-.373.427-.9.78-1.58 1.06s-1.487.42-2.42.42c-1.12 0-2.14-.347-3.06-1.04-.92-.693-1.433-1.733-1.54-3.12H55.2c.133-2.347-.2-4.42-1-6.22-.8-1.8-1.98-3.213-3.54-4.24C49.1 1.113 47.227.6 45.04.6c-1.92 0-3.687.427-5.3 1.28a10.074 10.074 0 0 0-3.88 3.6c-.973 1.547-1.46 3.373-1.46 5.48 0 2.187.46 4.067 1.38 5.64a9.228 9.228 0 0 0 3.84 3.62c1.64.84 3.527 1.26 5.66 1.26ZM49.56 9h-9.04c.187-1.36.727-2.347 1.62-2.96.893-.613 1.913-.92 3.06-.92 1.173 0 2.187.327 3.04.98.853.653 1.293 1.62 1.32 2.9Zm14.6 12V10.64c0-1.733.287-3.053.86-3.96s1.487-1.36 2.74-1.36c.96 0 1.647.233 2.06.7.413.467.667 1.087.76 1.86.093.773.14 1.627.14 2.56V21h6.12V10.52c0-1.733.28-3.033.84-3.9.56-.867 1.453-1.3 2.68-1.3.987 0 1.693.233 2.12.7.427.467.693 1.087.8 1.86.107.773.16 1.627.16 2.56V21h6.08V8.92c0-2.693-.48-4.753-1.44-6.18C87.12 1.313 85.373.6 82.84.6c-1.387 0-2.673.28-3.86.84a7.44 7.44 0 0 0-2.94 2.48c-.453-1.093-1.153-1.92-2.1-2.48C72.993.88 71.733.6 70.16.6c-1.467 0-2.72.347-3.76 1.04-1.04.693-1.787 1.413-2.24 2.16l-.76-2.64h-5.32V21h6.08Zm38.84.48c1.813 0 3.52-.373 5.12-1.12 1.6-.747 2.893-1.9 3.88-3.46.987-1.56 1.48-3.527 1.48-5.9 0-2.4-.493-4.367-1.48-5.9-.987-1.533-2.28-2.667-3.88-3.4-1.6-.733-3.307-1.1-5.12-1.1-1.84 0-3.56.367-5.16 1.1-1.6.733-2.893 1.867-3.88 3.4-.987 1.533-1.48 3.5-1.48 5.9 0 2.373.493 4.34 1.48 5.9.987 1.56 2.28 2.713 3.88 3.46 1.6.747 3.32 1.12 5.16 1.12Zm0-4.72c-1.227 0-2.253-.44-3.08-1.32-.827-.88-1.24-2.36-1.24-4.44 0-2.107.42-3.58 1.26-4.42.84-.84 1.86-1.26 3.06-1.26 1.173 0 2.18.42 3.02 1.26.84.84 1.26 2.313 1.26 4.42 0 2.08-.407 3.56-1.22 4.44-.813.88-1.833 1.32-3.06 1.32ZM122.52 21V11c0-1.573.393-2.707 1.18-3.4.787-.693 1.913-1.04 3.38-1.04.293 0 .56.007.8.02.24.013.52.047.84.1V.6c-1.52-.08-2.813.2-3.88.84-1.067.64-1.907 1.76-2.52 3.36l-1.08-3.64h-4.8V21h6.08Zm11.36 6.44c1.733 0 3.107-.187 4.12-.56 1.013-.373 1.847-1.027 2.5-1.96s1.3-2.24 1.94-3.92l7.6-19.84h-6.52l-3.8 12.4-3.88-12.4h-6.52l7.6 19.72c-.213.667-.447 1.153-.7 1.46-.253.307-.607.5-1.06.58-.453.08-1.133.12-2.04.12h-1.2v4.4h1.96Z"
                fill="currentColor"
                fillRule="nonzero"
              />
            </svg>
          </header>
          <main className="bg-white w-[85%] sm:w-[70%] lg:w-[40%] mx-auto rounded-xl p-5">
            <div>
              <p className="text-blue400 mb-2 text-sm">Select Theme</p>
              <div className="flex items-center gap-3">
                {["Numbers", "Icons"].map((item, index) => (
                  <div
                    onClick={() => setTheme(item.toLowerCase())}
                    className={`text-grey50 text-sm w-full rounded-full flex justify-center p-1.5 ${
                      theme === item.toLocaleLowerCase()
                        ? "bg-blue800"
                        : "bg-blue300"
                    }`}
                    key={index}
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>
            <div className="my-3">
              <p className="text-blue400 mb-2 text-sm">Number of Players</p>
              <div className="flex items-center gap-3">
                {["1", "2", "3", "4"].map((item, index) => (
                  <div
                    onClick={() => {
                      setPlayers(item);
                      console.log(players);
                    }}
                    className={`w-full text-grey50 text-sm rounded-full flex justify-center p-1.5 ${
                      players === item ? "bg-blue800" : "bg-blue300"
                    }`}
                    key={index}
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>
            <div className="my-3">
              <p className="text-blue400 mb-2 text-sm">Grid Size</p>
              <div className="flex items-center gap-3">
                {["4x4", "6x6"].map((item, index) => {
                  const size = parseInt(item[0]);
                  return (
                    <div
                      onClick={() => setGridSize(size)}
                      className={`w-full text-grey50 text-sm rounded-full flex justify-center p-1.5 ${
                        gridSize === size ? "bg-blue800" : "bg-blue300"
                      }`}
                      key={index}
                    >
                      {item}
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              onClick={handleStart}
              className="block mx-auto bg-orange400 text-grey50 p-1.5 text-sm rounded-2xl w-full mt-10 mb-2"
              type="button"
            >
              Start Game
            </button>
          </main>
        </div>
      ) : (
        <div>
          <header className="flex items-center justify-between w-[90%] mx-auto">
            <div className="flex justify-center py-10">
              <svg
                className="text-white"
                width="150"
                height="28"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M6.08 21V10.64c0-1.733.287-3.053.86-3.96s1.487-1.36 2.74-1.36c.96 0 1.647.233 2.06.7.413.467.667 1.087.76 1.86.093.773.14 1.627.14 2.56V21h6.12V10.52c0-1.733.28-3.033.84-3.9.56-.867 1.453-1.3 2.68-1.3.987 0 1.693.233 2.12.7.427.467.693 1.087.8 1.86.107.773.16 1.627.16 2.56V21h6.08V8.92c0-2.693-.48-4.753-1.44-6.18C29.04 1.313 27.293.6 24.76.6c-1.387 0-2.673.28-3.86.84a7.44 7.44 0 0 0-2.94 2.48c-.453-1.093-1.153-1.92-2.1-2.48C14.913.88 13.653.6 12.08.6c-1.467 0-2.72.347-3.76 1.04-1.04.693-1.787 1.413-2.24 2.16l-.76-2.64H0V21h6.08Zm39.2.48c1.627 0 3.22-.36 4.78-1.08 1.56-.72 2.86-1.84 3.9-3.36l-4.84-1.76c-.373.427-.9.78-1.58 1.06s-1.487.42-2.42.42c-1.12 0-2.14-.347-3.06-1.04-.92-.693-1.433-1.733-1.54-3.12H55.2c.133-2.347-.2-4.42-1-6.22-.8-1.8-1.98-3.213-3.54-4.24C49.1 1.113 47.227.6 45.04.6c-1.92 0-3.687.427-5.3 1.28a10.074 10.074 0 0 0-3.88 3.6c-.973 1.547-1.46 3.373-1.46 5.48 0 2.187.46 4.067 1.38 5.64a9.228 9.228 0 0 0 3.84 3.62c1.64.84 3.527 1.26 5.66 1.26ZM49.56 9h-9.04c.187-1.36.727-2.347 1.62-2.96.893-.613 1.913-.92 3.06-.92 1.173 0 2.187.327 3.04.98.853.653 1.293 1.62 1.32 2.9Zm14.6 12V10.64c0-1.733.287-3.053.86-3.96s1.487-1.36 2.74-1.36c.96 0 1.647.233 2.06.7.413.467.667 1.087.76 1.86.093.773.14 1.627.14 2.56V21h6.12V10.52c0-1.733.28-3.033.84-3.9.56-.867 1.453-1.3 2.68-1.3.987 0 1.693.233 2.12.7.427.467.693 1.087.8 1.86.107.773.16 1.627.16 2.56V21h6.08V8.92c0-2.693-.48-4.753-1.44-6.18C87.12 1.313 85.373.6 82.84.6c-1.387 0-2.673.28-3.86.84a7.44 7.44 0 0 0-2.94 2.48c-.453-1.093-1.153-1.92-2.1-2.48C72.993.88 71.733.6 70.16.6c-1.467 0-2.72.347-3.76 1.04-1.04.693-1.787 1.413-2.24 2.16l-.76-2.64h-5.32V21h6.08Zm38.84.48c1.813 0 3.52-.373 5.12-1.12 1.6-.747 2.893-1.9 3.88-3.46.987-1.56 1.48-3.527 1.48-5.9 0-2.4-.493-4.367-1.48-5.9-.987-1.533-2.28-2.667-3.88-3.4-1.6-.733-3.307-1.1-5.12-1.1-1.84 0-3.56.367-5.16 1.1-1.6.733-2.893 1.867-3.88 3.4-.987 1.533-1.48 3.5-1.48 5.9 0 2.373.493 4.34 1.48 5.9.987 1.56 2.28 2.713 3.88 3.46 1.6.747 3.32 1.12 5.16 1.12Zm0-4.72c-1.227 0-2.253-.44-3.08-1.32-.827-.88-1.24-2.36-1.24-4.44 0-2.107.42-3.58 1.26-4.42.84-.84 1.86-1.26 3.06-1.26 1.173 0 2.18.42 3.02 1.26.84.84 1.26 2.313 1.26 4.42 0 2.08-.407 3.56-1.22 4.44-.813.88-1.833 1.32-3.06 1.32ZM122.52 21V11c0-1.573.393-2.707 1.18-3.4.787-.693 1.913-1.04 3.38-1.04.293 0 .56.007.8.02.24.013.52.047.84.1V.6c-1.52-.08-2.813.2-3.88.84-1.067.64-1.907 1.76-2.52 3.36l-1.08-3.64h-4.8V21h6.08Zm11.36 6.44c1.733 0 3.107-.187 4.12-.56 1.013-.373 1.847-1.027 2.5-1.96s1.3-2.24 1.94-3.92l7.6-19.84h-6.52l-3.8 12.4-3.88-12.4h-6.52l7.6 19.72c-.213.667-.447 1.153-.7 1.46-.253.307-.607.5-1.06.58-.453.08-1.133.12-2.04.12h-1.2v4.4h1.96Z"
                  fill="currentColor"
                  fillRule="nonzero"
                />
              </svg>
            </div>
            <div className=" sm:flex sm:items-center sm:gap-5">
              <button
                onClick={() => setShowMenu(true)}
                className="bg-orange400 text-gray-50 py-2 px-4 rounded-xl sm:hidden"
                type="button"
              >
                Menu
              </button>
              <button
                onClick={handleRestart}
                className="hidden sm:block bg-orange400 text-gray-50 py-3 px-6 rounded-xl"
                type="button"
              >
                Restart
              </button>
              <button
                onClick={handleNewGame}
                className="hidden sm:block bg-blue100 text-blue800 py-3 px-6 rounded-xl"
                type="button"
              >
                New Game
              </button>
            </div>
          </header>
          <main>
            <section>
              <div
                className={`grid gap-3 sm:gap-4 px-5 sm:w-[70%] lg:w-[40%] sm:mx-auto`}
                style={{
                  gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
                }}
              >
                {tiles.map((tile) => (
                  <button
                    key={tile.id}
                    onClick={() => handleTileClick(tile)}
                    aria-label={tileLabel(tile)}
                    className={`aspect-square rounded-full w-[80%] sm:w-[70%] shadow-md focus:outline-none transform transition-all duration-150 hover:scale-105 ${
                      tile.revealed || tile.matched
                        ? "bg-white dark:bg-slate-700"
                        : "bg-gradient-to-br from-indigo-500 to-indigo-400"
                    } relative flex items-center justify-center text-2xl sm:text-3xl font-bold text-white`}
                  >
                    <div
                      className={`select-none pointer-events-none ${
                        tile.revealed || tile.matched
                          ? "opacity-100"
                          : "opacity-0"
                      }`}
                    >
                      {theme === "icons" ? tile.value : tile.value}
                    </div>

                    {!(tile.revealed || tile.matched) && (
                      <div className="absolute inset-0 rounded-xl opacity-0 hover:opacity-30 transition-opacity"></div>
                    )}
                  </button>
                ))}
              </div>
            </section>
            {players > 1 && (
              <section className="pt-15 pb-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-40">
                  {players > 1 && (
                    <div className="flex items-center gap-3 border mx-auto">
                      {scores.map((s, i) => (
                        <div
                          key={i}
                          className={`px-3 py-1 rounded ${
                            currentPlayer === i
                              ? "bg-orange400 text-white"
                              : "bg-grey50"
                          }`}
                        >
                          <div className="text-xs">Player {i + 1}</div>
                          <div className="font-semibold">{s}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )}
            {players < 2 && (
              <div className="pt-10 pb-5">
                <div className="flex items-center w-[80%] lg:w-[50%] mx-auto gap-4">
                  <div className="text-sm flex flex-col items-center rounded-lg justify-center bg-blue400 p-1.5 w-full">
                    <p className="text-blue100">Time</p>
                    <p className="text-lg font-semibold text-blue800">
                      {formatTime(time)}
                    </p>
                  </div>

                  <div className="text-sm flex flex-col items-center rounded-lg justify-center p-1.5 w-full border bg-blue400">
                    <p className="text-blue100">Moves</p>
                    <p className="text-lg font-semibold text-blue800">
                      {moves}
                    </p>
                  </div>
                </div>
              </div>
            )}
            {showEndModal && (
              <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
                <div className="bg-grey100 p-6 rounded-2xl shadow-xl w-[80%] mx-auto max-w-md">
                  <h2 className="text-2xl text-center font-bold text-blue950">
                    You did it!
                  </h2>
                  <p className="text-center text-sm text-blue400">
                    Game over! Here'show you got on...
                  </p>
                  <p className="my-4 flex justify-between bg-blue100 p-2">
                    <span className="text-blue400 font-bold">Time Elapsed</span>
                    <span className="text-lg font-bold text-blue800">
                      {formatTime(time)}
                    </span>
                  </p>
                  <p className="my-4 flex justify-between bg-blue100 p-2">
                    <span className="text-blue400 font-bold">Moves Taken</span>
                    <span className="text-lg font-bold text-blue800">
                      {moves} Moves
                    </span>
                  </p>

                  {players > 1 && (
                    <div className="mb-4">
                      <h4 className="font-semibold mb-2">Scores</h4>
                      <div className="flex gap-2">
                        {scores.map((s, i) => (
                          <div key={i} className="p-3 bg-blue400 rounded">
                            <div className="text-sm">Player {i + 1}</div>
                            <div className="font-bold text-lg">{s}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col gap-2 mt-4">
                    <button
                      onClick={() => {
                        handleRestart();
                        setShowEndModal(false);
                      }}
                      className="flex-1 py-2 bg-orange400 text-grey50 font-bold rounded-3xl"
                    >
                      Restart
                    </button>
                    <button
                      onClick={() => {
                        handleNewGame();
                      }}
                      className="flex-1 py-2 bg-blue100 text-blue800 font-bold rounded-3xl"
                    >
                      Setup New Game
                    </button>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      )}

      {showMenu && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
          <div className="bg-white p-6 rounded-2xl shadow-xl w-[80%] mx-auto flex flex-col gap-3">
            <button
              onClick={() => {
                handleRestart();
                setShowMenu(false);
              }}
              className="block text-sm font-bold w-full rounded-full p-1.5 bg-orange400 text-grey50"
              type="button"
            >
              Restart
            </button>
            <button
              onClick={() => {
                handleNewGame();
                setShowMenu(false);
              }}
              className="block w-full rounded-full p-1.5 bg-blue100 text-blue800 font-bold text-sm"
              type="button"
            >
              New Game
            </button>
            <button
              onClick={() => setShowMenu(false)}
              className="block w-full rounded-full p-1.5 bg-blue100 text-blue800 text-sm font-bold"
              type="button"
            >
              Resume Game
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
