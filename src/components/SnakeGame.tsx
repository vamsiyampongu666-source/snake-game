import { useState, useEffect, useRef, useCallback } from 'react';

type Point = { x: number; y: number };

const GRID_SIZE = 20;
const INITIAL_SPEED = 150;

const getRandomPosition = (): Point => {
  return {
    x: Math.floor(Math.random() * GRID_SIZE),
    y: Math.floor(Math.random() * GRID_SIZE),
  };
};

export function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [direction, setDirection] = useState<Point>({ x: 0, y: -1 });
  const [food, setFood] = useState<Point>(getRandomPosition());
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [speed, setSpeed] = useState(INITIAL_SPEED);
  
  const directionRef = useRef(direction);
  const snakeRef = useRef(snake);
  const foodRef = useRef(food);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    directionRef.current = direction;
    snakeRef.current = snake;
    foodRef.current = food;
  }, [direction, snake, food]);

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setDirection({ x: 0, y: -1 });
    setFood(getRandomPosition());
    setGameOver(false);
    setScore(0);
    setSpeed(INITIAL_SPEED);
  };

  const draw = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.clearRect(0, 0, width, height);
    
    // Draw grid background
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, width, height);

    const cellWidth = width / GRID_SIZE;
    const cellHeight = height / GRID_SIZE;

    // Draw grid lines
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i < width; i += cellWidth) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, height); ctx.stroke();
    }
    for (let i = 0; i < height; i += cellHeight) {
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(width, i); ctx.stroke();
    }

    // Draw snake
    snakeRef.current.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? '#ff00ff' : '#00ffff';
      ctx.fillRect(segment.x * cellWidth, segment.y * cellHeight, cellWidth, cellHeight);
      
      // Glitch effect on snake segments randomly
      if (Math.random() > 0.95) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(
          segment.x * cellWidth + Math.random() * 5, 
          segment.y * cellHeight, 
          cellWidth / 2, 
          cellHeight / 2
        );
      }
    });

    // Draw food
    ctx.fillStyle = Math.random() > 0.5 ? '#ff00ff' : '#00ffff';
    ctx.fillRect(foodRef.current.x * cellWidth, foodRef.current.y * cellHeight, cellWidth, cellHeight);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling when using arrow keys or space
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }
      
      const currentDir = directionRef.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
          if (currentDir.y !== 1) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
          if (currentDir.y !== -1) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
          if (currentDir.x !== 1) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
          if (currentDir.x !== -1) setDirection({ x: 1, y: 0 });
          break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (gameOver) return;

    const moveSnake = () => {
      const s = [...snakeRef.current];
      const head = { ...s[0] };
      const dir = directionRef.current;

      head.x += dir.x;
      head.y += dir.y;

      // Check collision with walls
      if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        setGameOver(true);
        return;
      }

      // Check collision with self
      for (let i = 0; i < s.length; i++) {
        if (s[i].x === head.x && s[i].y === head.y) {
          setGameOver(true);
          return;
        }
      }

      s.unshift(head);

      // Check food collision
      if (head.x === foodRef.current.x && head.y === foodRef.current.y) {
        setScore((prev) => {
          const newScore = prev + 10;
          if (newScore % 50 === 0) {
            setSpeed((prevSpeed) => Math.max(50, prevSpeed - 15));
          }
          return newScore;
        });
        setFood(getRandomPosition());
      } else {
        s.pop();
      }

      setSnake(s);
    };

    const interval = setInterval(moveSnake, speed);
    return () => clearInterval(interval);
  }, [speed, gameOver]);

  // Render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    const render = () => {
      draw(ctx, canvas.width, canvas.height);
      animationFrameId = window.requestAnimationFrame(render);
    };
    render();

    return () => window.cancelAnimationFrame(animationFrameId);
  }, [draw]);

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center p-2 pt-8">
      <div className="absolute top-0 left-0 w-full flex justify-between uppercase text-xl md:text-2xl px-2">
        <span>SCORE: {score.toString().padStart(4, '0')}</span>
        <span>LEVEL: {Math.floor(score / 50) + 1}</span>
      </div>
      
      {/* Container to enforce square aspect ratio */}
      <div className="relative w-full max-w-[500px] aspect-square border-2 border-[var(--glitch-magenta)]">
        <canvas
          ref={canvasRef}
          width={500}
          height={500}
          className="w-full h-full object-contain bg-[#050505] block"
        />
        
        {gameOver && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center uppercase text-center p-4 z-10 backdrop-blur-sm">
            <h2 className="text-4xl text-[var(--glitch-cyan)] glitch-text mb-4" data-text="GAME_OVER">GAME_OVER</h2>
            <p className="text-2xl mb-8 text-[var(--glitch-magenta)]">FINAL_SCORE: {score}</p>
            <button 
              onClick={resetGame}
              className="px-6 py-2 text-xl border-2 border-[var(--glitch-cyan)] hover:bg-[var(--glitch-cyan)] hover:text-black transition-colors focus:outline-none"
            >
              /REBOOT_SEQUENCE
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
