import React from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  return (
    <div className="min-h-screen bg-black text-cyan-400 flex flex-col relative overflow-hidden font-sans screen-tear">
      <div className="static-noise" />
      <div className="scanlines" />
      
      <header className="w-full p-6 text-center relative z-10 border-b-4 border-fuchsia-600 mb-4 bg-black">
        <h1 className="text-4xl md:text-6xl font-mono glitch" data-text="SYS.CORRUPT">
          SYS.CORRUPT
        </h1>
        <p className="text-fuchsia-500 font-sans text-2xl mt-4 tracking-widest animate-pulse">
          [ DIRECTIVE: SURVIVE ]
        </p>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-4 gap-8 relative z-10">
        <div className="w-full max-w-4xl grid grid-cols-1 gap-8 items-center">
          <SnakeGame />
        </div>
      </main>

      <footer className="w-full p-4 md:p-6 relative z-10 mt-auto border-t-4 border-cyan-600 bg-black">
        <MusicPlayer />
      </footer>
    </div>
  );
}
