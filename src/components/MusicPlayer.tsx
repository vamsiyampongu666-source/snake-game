import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Disc3 } from 'lucide-react';

const TRACKS = [
  {
    id: 1,
    title: "NEO_TOKYO_DRIFT.wav",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
  },
  {
    id: 2,
    title: "ACID_RAIN_PROTOCOL.mp3",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3"
  },
  {
    id: 3,
    title: "VOID_TRANSMISSION.flac",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
  }
];

export function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [timeStr, setTimeStr] = useState("00:00 / 00:00");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Create audio element if it doesn't exist
    if (!audioRef.current) {
      audioRef.current = new Audio(TRACKS[currentTrackIndex].url);
      audioRef.current.loop = false;
      audioRef.current.volume = 0.5;
    }

    const audio = audioRef.current;

    const updateProgress = () => {
      if (audio.duration) {
        setProgress((audio.currentTime / audio.duration) * 100);
        
        const formatTime = (time: number) => {
          const m = Math.floor(time / 60).toString().padStart(2, '0');
          const s = Math.floor(time % 60).toString().padStart(2, '0');
          return `${m}:${s}`;
        };
        setTimeStr(`${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`);
      }
    };

    const handleEnded = () => playNext();

    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateProgress);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [currentTrackIndex]);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.src = TRACKS[currentTrackIndex].url;
      if (isPlaying) {
        audio.play().catch(e => console.error("Audio play failed:", e));
      }
    }
  }, [currentTrackIndex]);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      if (isPlaying) {
        audio.play().catch(e => {
          console.error("Audio play failed:", e);
          setIsPlaying(false);
        });
      } else {
        audio.pause();
      }
    }
  }, [isPlaying]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const playNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
  };

  const playPrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (audio && audio.duration) {
      const newTime = (Number(e.target.value) / 100) * audio.duration;
      audio.currentTime = newTime;
      setProgress(Number(e.target.value));
    }
  };

  return (
    <div className="flex flex-col h-full uppercase tracking-wider relative z-20">
      <h2 className="text-2xl mb-6 flex items-center gap-2 border-b-2 border-[#00ffff] pb-2">
        <Disc3 className={`w-6 h-6 ${isPlaying ? 'animate-spin' : ''}`} />
        AUDIO_MODULE
      </h2>
      
      <div className="flex-grow flex flex-col justify-center">
        <div className="mb-4">
          <p className="text-[var(--glitch-magenta)] text-sm mb-1">NOW_PLAYING:</p>
          <div className="relative overflow-hidden h-8">
            <p className="text-lg md:text-xl whitespace-nowrap absolute">
               {">"} {TRACKS[currentTrackIndex].title}
            </p>
          </div>
        </div>
        
        <div className="mb-6">
          <input 
            type="range" 
            min="0" 
            max="100" 
            value={progress || 0} 
            onChange={handleSeek}
            className="w-full h-2 bg-[#050505] border border-[#00ffff] appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, #00ffff 0%, #00ffff ${progress}%, #050505 ${progress}%, #050505 100%)`
            }}
          />
          <div className="text-right mt-1 text-sm text-[var(--glitch-magenta)]">
            {timeStr}
          </div>
        </div>
        
        <div className="flex justify-between items-center bg-[#111] p-4 border border-[#ff00ff]">
          <button onClick={playPrev} className="hover:text-[var(--glitch-magenta)] transition-colors focus:outline-none">
            <SkipBack className="w-8 h-8" />
          </button>
          
          <button onClick={togglePlay} className="text-[#050505] bg-[#00ffff] rounded-full p-3 hover:bg-[#ff00ff] hover:text-[#050505] transition-colors focus:outline-none focus:ring-2 focus:ring-[#ff00ff]">
             {isPlaying ? <Pause className="w-8 h-8 fill-current" /> : <Play className="w-8 h-8 fill-current" />}
          </button>
          
          <button onClick={playNext} className="hover:text-[var(--glitch-magenta)] transition-colors focus:outline-none">
            <SkipForward className="w-8 h-8" />
          </button>
        </div>
        
        <div className="mt-8 pt-4 border-t border-gray-800 text-xs text-gray-500 opacity-70">
          <p>TRACK {currentTrackIndex + 1} OF {TRACKS.length}</p>
          <p>STATUS: {isPlaying ? "TRANSMITTING" : "IDLE"}</p>
        </div>
      </div>
    </div>
  );
}
