import React, { useState, useRef, useEffect } from 'react';

const TRACKS = [
  {
    id: 1,
    title: "CORRUPT_SECTOR_01",
    artist: "ERR_UNKNOWN",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  },
  {
    id: 2,
    title: "MEM_LEAK_DETECTED",
    artist: "SYS_ADMIN",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
  },
  {
    id: 3,
    title: "KERNEL_PANIC",
    artist: "ROOT_ACCESS",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Playback failed:", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleTrackEnd = () => {
    nextTrack();
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current) {
      const bounds = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - bounds.left;
      const percentage = x / bounds.width;
      audioRef.current.currentTime = percentage * audioRef.current.duration;
    }
  };

  return (
    <div className="w-full max-w-md mx-auto bg-black border-4 border-cyan-600 p-4 relative">
      <div className="absolute top-0 left-0 w-full h-1 bg-fuchsia-600 animate-pulse" />
      
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleTrackEnd}
      />
      
      <div className="flex items-center gap-4 mb-4">
        <div className={`w-16 h-16 bg-black flex items-center justify-center border-2 border-fuchsia-600 ${isPlaying ? 'animate-pulse' : ''}`}>
          <span className="font-mono text-cyan-400 text-2xl">
            {isPlaying ? '>>' : '||'}
          </span>
        </div>
        <div className="flex-1 overflow-hidden">
          <h3 className="font-mono text-fuchsia-500 text-sm md:text-base truncate uppercase">
            {currentTrack.title}
          </h3>
          <p className="text-cyan-400 font-sans text-xl truncate">
            {currentTrack.artist}
          </p>
        </div>
        <button 
          onClick={() => setIsMuted(!isMuted)}
          className="p-2 text-fuchsia-600 hover:text-cyan-400 font-mono text-xl transition-none"
        >
          {isMuted ? '[MUTE]' : '[VOL]'}
        </button>
      </div>

      {/* Progress Bar */}
      <div 
        className="h-6 bg-black border-2 border-fuchsia-600 mb-4 cursor-pointer relative"
        onClick={handleProgressClick}
      >
        <div 
          className="h-full bg-cyan-400 transition-all duration-100 ease-linear"
          style={{ width: `${progress}%` }}
        />
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="font-mono text-black text-xs mix-blend-difference">
            BUFFER: {Math.round(progress)}%
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between px-4">
        <button 
          onClick={prevTrack}
          className="text-cyan-400 hover:text-fuchsia-600 font-mono text-2xl transition-none"
        >
          [|&lt;]
        </button>
        
        <button 
          onClick={togglePlay}
          className="text-fuchsia-600 hover:text-cyan-400 font-mono text-4xl transition-none"
        >
          {isPlaying ? '[||]' : '[>]'}
        </button>
        
        <button 
          onClick={nextTrack}
          className="text-cyan-400 hover:text-fuchsia-600 font-mono text-2xl transition-none"
        >
          [&gt;|]
        </button>
      </div>
    </div>
  );
}
