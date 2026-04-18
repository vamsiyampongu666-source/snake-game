import { SnakeGame } from './components/SnakeGame';
import { MusicPlayer } from './components/MusicPlayer';

export default function App() {
  return (
    <div className="flex flex-col h-screen w-full p-4 md:p-8">
      <header className="mb-4 text-center">
        <h1 className="text-4xl md:text-6xl uppercase tracking-widest glitch-text" data-text="SYSTEM_FAILURE // PROTOCOL: SNAKE">
          SYSTEM_FAILURE // PROTOCOL: SNAKE
        </h1>
        <p className="mt-2 text-xl md:text-2xl" style={{ color: "var(--glitch-magenta)" }}>
          AWAITING_INPUT... [AUDIO FEED ACTIVE]
        </p>
      </header>
      
      <main className="flex-grow flex flex-col md:flex-row items-center justify-center gap-8 relative z-10 w-full max-w-7xl mx-auto">
        <div className="w-full md:w-3/4 max-w-2xl h-[50vh] md:h-[70vh] border-glitch flex items-center justify-center p-2 relative">
          <SnakeGame />
        </div>
        
        <div className="w-full md:w-1/4 max-w-sm border-glitch p-6 relative">
          <MusicPlayer />
        </div>
      </main>
      
      <footer className="mt-4 text-center opacity-60 text-lg uppercase tracking-wider relative z-10">
        END_OF_TRANSMISSION
      </footer>
    </div>
  );
}
