import React, { useState, useEffect, useRef, useCallback } from 'react';

type Point = { x: number; y: number };
type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

const GRID_SIZE = 20;
const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION: Direction = 'UP';
const GAME_SPEED = 100;

const generateFood = (snake: Point[]): Point => {
  let newFood: Point;
  while (true) {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    const isOnSnake = snake.some(
      (segment) => segment.x === newFood.x && segment.y === newFood.y
    );
    if (!isOnSnake) break;
  }
  return newFood;
};

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Direction>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  const directionRef = useRef<Direction>(INITIAL_DIRECTION);
  const gameLoopRef = useRef<number | null>(null);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setFood(generateFood(INITIAL_SNAKE));
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    setHasStarted(true);
  };

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (gameOver) return;

      if (e.key === ' ' || e.key === 'Escape') {
        e.preventDefault();
        setIsPaused((prev) => !prev);
        return;
      }

      if (!hasStarted && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(e.key)) {
        setHasStarted(true);
      }

      const currentDir = directionRef.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (currentDir !== 'DOWN') directionRef.current = 'UP';
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (currentDir !== 'UP') directionRef.current = 'DOWN';
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (currentDir !== 'RIGHT') directionRef.current = 'LEFT';
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (currentDir !== 'LEFT') directionRef.current = 'RIGHT';
          break;
      }
    },
    [gameOver, hasStarted]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const moveSnake = useCallback(() => {
    if (gameOver || isPaused || !hasStarted) return;

    setSnake((prevSnake) => {
      const head = prevSnake[0];
      const newHead = { ...head };

      switch (directionRef.current) {
        case 'UP': newHead.y -= 1; break;
        case 'DOWN': newHead.y += 1; break;
        case 'LEFT': newHead.x -= 1; break;
        case 'RIGHT': newHead.x += 1; break;
      }

      if (
        newHead.x < 0 || newHead.x >= GRID_SIZE ||
        newHead.y < 0 || newHead.y >= GRID_SIZE
      ) {
        setGameOver(true);
        return prevSnake;
      }

      if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
        setGameOver(true);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      if (newHead.x === food.x && newHead.y === food.y) {
        setScore((s) => s + 16);
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop();
      }

      setDirection(directionRef.current);
      return newSnake;
    });
  }, [gameOver, isPaused, hasStarted, food]);

  useEffect(() => {
    gameLoopRef.current = window.setInterval(moveSnake, GAME_SPEED);
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [moveSnake]);

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-md mx-auto">
      <div className="flex justify-between w-full mb-2 px-2 font-mono text-sm md:text-base">
        <div className="text-cyan-400">
          MEM_ALLOC: 0x{score.toString(16).padStart(4, '0').toUpperCase()}
        </div>
        <div className="text-fuchsia-500 animate-pulse">
          PROCESS: SNAKE.EXE
        </div>
      </div>

      <div className="relative bg-black border-4 border-fuchsia-600 p-1">
        <div
          className="grid bg-black"
          style={{
            gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
            width: 'min(90vw, 400px)',
            height: 'min(90vw, 400px)',
          }}
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
            const x = i % GRID_SIZE;
            const y = Math.floor(i / GRID_SIZE);
            const isSnakeHead = snake[0].x === x && snake[0].y === y;
            const isSnakeBody = snake.some(
              (segment, idx) => idx !== 0 && segment.x === x && segment.y === y
            );
            const isFood = food.x === x && food.y === y;

            return (
              <div
                key={i}
                className={`
                  w-full h-full border-[1px] border-zinc-900
                  ${isSnakeHead ? 'bg-fuchsia-600' : ''}
                  ${isSnakeBody ? 'bg-cyan-400' : ''}
                  ${isFood ? 'bg-white animate-ping' : ''}
                `}
              />
            );
          })}
        </div>

        {/* Overlays */}
        {(!hasStarted || gameOver || isPaused) && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20 border-4 border-cyan-400 m-2">
            {!hasStarted && !gameOver && (
              <div className="text-center">
                <h2 className="text-2xl md:text-3xl font-mono text-cyan-400 mb-4 glitch" data-text="INITIALIZE">INITIALIZE</h2>
                <p className="text-fuchsia-500 font-sans text-xl animate-pulse">[ PRESS ANY KEY ]</p>
              </div>
            )}
            {isPaused && !gameOver && hasStarted && (
              <div className="text-center">
                <h2 className="text-3xl font-mono text-yellow-400 mb-4 glitch" data-text="SUSPENDED">SUSPENDED</h2>
                <p className="text-cyan-400 font-sans text-xl">[ SPACE TO RESUME ]</p>
              </div>
            )}
            {gameOver && (
              <div className="text-center">
                <h2 className="text-3xl md:text-4xl font-mono text-fuchsia-600 mb-2 glitch" data-text="SYSTEM FAILURE">SYSTEM FAILURE</h2>
                <p className="text-cyan-400 font-sans text-2xl mb-6">DATA LOSS: {score} BYTES</p>
                <button
                  onClick={resetGame}
                  className="px-6 py-2 bg-fuchsia-600 text-black font-mono text-xl hover:bg-cyan-400 hover:text-black transition-none uppercase"
                >
                  [ REBOOT ]
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-6 flex gap-8 text-xl font-sans text-fuchsia-600">
        <div className="flex items-center gap-2">
          <span>[W A S D]</span>
          <span className="text-cyan-400">MOVE</span>
        </div>
        <div className="flex items-center gap-2">
          <span>[SPACE]</span>
          <span className="text-cyan-400">HALT</span>
        </div>
      </div>
    </div>
  );
}
