import { create } from 'zustand';
import { Candle, Trade, LeaderboardEntry, DailyChallenge, MarketState, BadgeType, Achievement } from '../types/trading';
import { storage } from '../utils/storage';
import { generateHistory, generateNextCandle } from '../utils/priceEngine';
import { playClick, playWin, playLoss } from '../utils/sound';
import { evaluateTrade } from '../utils/tradeEngine';
import { updateLeaderboard } from '../utils/leaderboard';

const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  { id: 'first_trade', name: 'First Blood 🩸', description: 'Placed your first trade in the Arena.', unlocked: false, icon: '🎯' },
  { id: 'first_win', name: 'Winner Winner 🍗', description: 'Won your first trade in the Arena.', unlocked: false, icon: '🏆' },
  { id: 'hot_streak', name: 'Hot Streak 🔥', description: 'Reached a 3-win streak.', unlocked: false, icon: '🔥' },
  { id: 'double_money', name: 'Double Money 💰', description: 'Grew starting balance to $100.', unlocked: false, icon: '💰' },
  { id: 'market_wizard', name: 'Market Wizard ⚡', description: 'Reached a 10-win streak.', unlocked: false, icon: '⚡' },
  { id: 'diamond_hands', name: 'Diamond Hands 💎', description: 'Won a trade with a max stake ($50).', unlocked: false, icon: '💎' },
];

const checkAchievements = (balance: number, trades: Trade[], streakCount: number, lastTrade: Trade | null): Achievement[] => {
  const savedAchievements = storage.getAchievements();
  const achievements = DEFAULT_ACHIEVEMENTS.map(def => {
    const saved = savedAchievements.find(s => s.id === def.id);
    return saved ? saved : def;
  });

  let changed = false;
  const nowStr = new Date().toLocaleDateString();

  const unlock = (id: string) => {
    const ach = achievements.find(a => a.id === id);
    if (ach && !ach.unlocked) {
      ach.unlocked = true;
      ach.unlockedAt = nowStr;
      changed = true;
    }
  };

  // 1. First Trade
  if (trades.length >= 1) {
    unlock('first_trade');
  }
  // 2. First Win
  if (trades.some(t => t.status === 'WON')) {
    unlock('first_win');
  }
  // 3. Hot Streak
  if (streakCount >= 3) {
    unlock('hot_streak');
  }
  // 4. Double Money
  if (balance >= 100) {
    unlock('double_money');
  }
  // 5. Market Wizard
  if (streakCount >= 10) {
    unlock('market_wizard');
  }
  // 6. Diamond Hands
  if (lastTrade && lastTrade.status === 'WON' && lastTrade.amount === 50) {
    unlock('diamond_hands');
  }

  if (changed) {
    storage.setAchievements(achievements);
  }
  return achievements;
};

interface GameState {
  candles: Candle[];
  currentPrice: number;
  marketState: MarketState;
  balance: number;
  trades: Trade[];
  activeTrade: Trade | null;
  leaderboard: LeaderboardEntry[];
  dailyChallenge: DailyChallenge;
  streakCount: number;
  maxStreak: number;
  soundEnabled: boolean;
  showIchimoku: boolean;
  isLinkedInModalOpen: boolean;
  cooldownStart: number | null; // Unix timestamp
  hasFollowedLinkedIn: boolean;
  userName: string;
  achievements: Achievement[];
  
  // Replay trade states
  lastTradeReplay: Trade | null;
  showReplay: boolean;

  // Actions
  initializeGame: () => void;
  tickGame: (timestamp: number) => void;
  placeTrade: (type: 'BUY' | 'SELL', amount: number) => { success: boolean; error?: string };
  closeTrade: () => void;
  toggleSound: () => void;
  toggleIchimoku: () => void;
  openLinkedInModal: () => void;
  closeLinkedInModal: () => void;
  triggerFollow: () => void;
  resetBalance: () => void;
  setUserName: (name: string) => void;
  closeReplay: () => void;
  openReplay: (trade: Trade) => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  candles: [],
  currentPrice: 100,
  marketState: {
    regime: 'BULL_MARKET',
    name: 'Bull Market',
    sentiment: 'Bullish',
    volume: 15.0,
    change24h: 0,
  },
  balance: 50,
  trades: [],
  activeTrade: null,
  leaderboard: [],
  dailyChallenge: {
    goal: 100,
    highestBalance: 50,
    badge: 'None',
    completed: false,
  },
  streakCount: 0,
  maxStreak: 0,
  soundEnabled: true,
  showIchimoku: true,
  isLinkedInModalOpen: false,
  cooldownStart: null,
  hasFollowedLinkedIn: false,
  userName: 'You',
  achievements: [],
  lastTradeReplay: null,
  showReplay: false,

  initializeGame: () => {
    const savedBalance = storage.getBalance(50);
    const savedTrades = storage.getTrades();
    const savedLeaderboard = storage.getLeaderboard();
    const savedSound = storage.getSoundEnabled(true);
    const savedChallenge = storage.getDailyChallenge();
    const savedCooldown = storage.getCooldownStart();
    const savedFollow = storage.getHasFollowed();

    // Check if cooldown has already expired
    const now = Math.floor(Date.now() / 1000);
    let cooldownStart = savedCooldown;
    if (savedCooldown && now - savedCooldown >= 300) {
      cooldownStart = null;
      storage.setCooldownStart(null);
    }

    // Pre-generate 150 seconds of history
    const { candles, finalPrice } = generateHistory(150);

    // Calculate max win streak from history
    let maxStreak = 0;
    let currentStreak = 0;
    savedTrades.forEach((t) => {
      if (t.status === 'WON') {
        currentStreak++;
        if (currentStreak > maxStreak) maxStreak = currentStreak;
      } else if (t.status === 'LOST') {
        currentStreak = 0;
      }
    });

    const achievements = checkAchievements(savedBalance, savedTrades, currentStreak, null);

    set({
      candles,
      currentPrice: finalPrice,
      balance: savedBalance,
      trades: savedTrades,
      leaderboard: savedLeaderboard,
      soundEnabled: savedSound,
      dailyChallenge: savedChallenge,
      cooldownStart,
      hasFollowedLinkedIn: savedFollow,
      maxStreak,
      streakCount: currentStreak,
      achievements,
    });
  },

  tickGame: (timestamp) => {
    const { candles, activeTrade } = get();
    if (candles.length === 0) return;

    const lastCandle = candles[candles.length - 1];
    // Safeguard: Prevent duplicate timestamps on lightweight-charts
    if (timestamp <= lastCandle.time) {
      return;
    }

    // Generate next candle
    const lastClose = lastCandle.close;
    const { candle, newState } = generateNextCandle(lastClose, timestamp);

    // Update candles list, filter out any potential duplicates by timestamp and sort
    const cleanCandles = candles.filter((c) => c.time !== timestamp);
    const newCandles = [...cleanCandles.slice(-300), candle].sort((a, b) => a.time - b.time);

    set({
      candles: newCandles,
      currentPrice: candle.close,
      marketState: newState,
    });

    // Update active trade if one exists
    if (activeTrade) {
      const updatedHistory = [...activeTrade.priceHistory, candle.close];
      const timeRemaining = activeTrade.exitTime - timestamp;
      
      // Calculate live P/L (double-or-nothing display helper)
      let livePnl = 0;
      const isUp = candle.close > activeTrade.entryPrice;
      const isDown = candle.close < activeTrade.entryPrice;

      if (activeTrade.type === 'BUY') {
        livePnl = isUp ? activeTrade.amount : isDown ? -activeTrade.amount : 0;
      } else {
        livePnl = isDown ? activeTrade.amount : isUp ? -activeTrade.amount : 0;
      }

      set({
        activeTrade: {
          ...activeTrade,
          priceHistory: updatedHistory,
          pnl: livePnl,
        },
      });

      // If trade duration has elapsed (30 seconds)
      if (timeRemaining <= 0) {
        get().closeTrade();
      }
    }

    // Check cooldown timer expiration
    const now = Math.floor(Date.now() / 1000);
    const { cooldownStart } = get();
    if (cooldownStart && now - cooldownStart >= 300) {
      set({ cooldownStart: null });
      storage.setCooldownStart(null);
    }
  },

  placeTrade: (type, amount) => {
    const { activeTrade, balance, currentPrice, candles, soundEnabled } = get();
    const now = candles.length > 0 ? candles[candles.length - 1].time : Math.floor(Date.now() / 1000);

    if (activeTrade) {
      return { success: false, error: 'A trade is already active!' };
    }

    if (balance < amount) {
      return { success: false, error: 'Insufficient balance!' };
    }

    if (![10, 20, 30, 40, 50].includes(amount)) {
      return { success: false, error: 'Invalid trade size! Must be $10, $20, $30, $40, or $50.' };
    }

    const newTrade: Trade = {
      id: Math.random().toString(36).substring(7),
      type,
      amount,
      entryPrice: currentPrice,
      entryTime: now,
      exitTime: now + 30,
      status: 'OPEN',
      pnl: 0,
      priceHistory: [currentPrice],
    };

    const newBalance = +(balance - amount).toFixed(2);
    storage.setBalance(newBalance);

    if (soundEnabled) {
      playClick();
    }

    set({
      activeTrade: newTrade,
      balance: newBalance,
    });

    return { success: true };
  },

  closeTrade: () => {
    const { activeTrade, balance, trades, streakCount, maxStreak, soundEnabled, userName } = get();
    if (!activeTrade) return;

    const finalPrice = get().currentPrice;
    
    // Evaluate trade outcome
    const { status, pnl } = evaluateTrade(activeTrade.type, activeTrade.entryPrice, finalPrice, activeTrade.amount);
    
    // Calculate new balance
    const returnedCapital = status === 'WON' ? activeTrade.amount * 2 : 0;
    const newBalance = +(balance + returnedCapital).toFixed(2);
    
    storage.setBalance(newBalance);

    const closedTrade: Trade = {
      ...activeTrade,
      status,
      exitPrice: finalPrice,
      pnl,
    };

    // Update trades list
    const newTrades = [closedTrade, ...trades];
    storage.setTrades(newTrades);

    // Update streak counts
    let newStreak = streakCount;
    if (status === 'WON') {
      newStreak++;
      if (soundEnabled) playWin();
    } else {
      newStreak = 0;
      if (soundEnabled) playLoss();
    }
    const newMaxStreak = Math.max(maxStreak, newStreak);

    // Update daily challenge details
    const currentChallenge = get().dailyChallenge;
    const challengeHighestBalance = Math.max(currentChallenge.highestBalance, newBalance);
    
    let badge: BadgeType = 'None';
    if (challengeHighestBalance >= 150) badge = 'Diamond';
    else if (challengeHighestBalance >= 100) badge = 'Gold';
    else if (challengeHighestBalance >= 80) badge = 'Silver';
    else if (challengeHighestBalance >= 60) badge = 'Bronze';

    const completed = challengeHighestBalance >= 100;
    const updatedChallenge = {
      ...currentChallenge,
      highestBalance: challengeHighestBalance,
      badge,
      completed,
    };
    storage.setDailyChallenge(updatedChallenge);

    // Update local leaderboard
    let currentLeaderboard = [...get().leaderboard];
    const totalTrades = newTrades.length;
    const wins = newTrades.filter((t) => t.status === 'WON').length;
    const winRate = totalTrades > 0 ? Math.round((wins / totalTrades) * 100) : 0;

    const userEntry: LeaderboardEntry = {
      name: userName,
      balance: newBalance,
      winRate,
      winStreak: newMaxStreak,
      date: new Date().toLocaleDateString(),
    };

    currentLeaderboard = updateLeaderboard(currentLeaderboard, userEntry);
    storage.setLeaderboard(currentLeaderboard);

    // Trigger achievements unlock check
    const achievements = checkAchievements(newBalance, newTrades, newStreak, closedTrade);

    set({
      activeTrade: null,
      balance: newBalance,
      trades: newTrades,
      streakCount: newStreak,
      maxStreak: newMaxStreak,
      dailyChallenge: updatedChallenge,
      leaderboard: currentLeaderboard,
      lastTradeReplay: closedTrade,
      achievements,
    });
  },

  toggleSound: () => {
    const nextState = !get().soundEnabled;
    storage.setSoundEnabled(nextState);
    set({ soundEnabled: nextState });
  },

  toggleIchimoku: () => {
    set({ showIchimoku: !get().showIchimoku });
  },

  openLinkedInModal: () => {
    set({ isLinkedInModalOpen: true });
  },

  closeLinkedInModal: () => {
    set({ isLinkedInModalOpen: false });
  },

  triggerFollow: () => {
    storage.setHasFollowed(true);
    set({ hasFollowedLinkedIn: true });
  },

  resetBalance: () => {
    const now = Math.floor(Date.now() / 1000);
    const { cooldownStart } = get();

    // Prevent resetting if cooldown is active
    if (cooldownStart) return;

    storage.setBalance(50);
    storage.setCooldownStart(now);
    
    // Update daily challenge if reset to 50
    const currentChallenge = get().dailyChallenge;
    const updatedChallenge = {
      ...currentChallenge,
      highestBalance: Math.max(currentChallenge.highestBalance, 50),
    };
    storage.setDailyChallenge(updatedChallenge);

    const achievements = checkAchievements(50, get().trades, get().streakCount, null);

    set({
      balance: 50,
      cooldownStart: now,
      isLinkedInModalOpen: false,
      dailyChallenge: updatedChallenge,
      achievements,
    });
  },

  setUserName: (name) => {
    const currentName = get().userName;
    let currentLeaderboard = [...get().leaderboard];
    
    // Update name on the leaderboard
    currentLeaderboard = currentLeaderboard.map((e) => {
      if (e.name === currentName) {
        return { ...e, name };
      }
      return e;
    });
    storage.setLeaderboard(currentLeaderboard);

    set({ userName: name, leaderboard: currentLeaderboard });
  },

  closeReplay: () => {
    set({ showReplay: false });
  },

  openReplay: (trade) => {
    set({ lastTradeReplay: trade, showReplay: true });
  }
}));
