import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/gameStore';

export function useTrading() {
  const initializeGame = useGameStore((state) => state.initializeGame);
  const tickGame = useGameStore((state) => state.tickGame);
  const isInitialized = useRef(false);

  useEffect(() => {
    // Prevent double initialization in React StrictMode
    if (!isInitialized.current) {
      initializeGame();
      isInitialized.current = true;
    }

    const interval = setInterval(() => {
      const timestamp = Math.floor(Date.now() / 1000);
      tickGame(timestamp);
    }, 1000);

    return () => clearInterval(interval);
  }, [initializeGame, tickGame]);
}
