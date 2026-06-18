import { Trade, LeaderboardEntry, DailyChallenge, Achievement } from '../types/trading';

const KEYS = {
  BALANCE: 'vsp_balance',
  TRADES: 'vsp_trades',
  LEADERBOARD: 'vsp_leaderboard',
  SOUND_ENABLED: 'vsp_sound_enabled',
  DAILY_CHALLENGE: 'vsp_daily_challenge',
  COOLDOWN_START: 'vsp_cooldown_start',
  HAS_FOLLOWED: 'vsp_has_followed',
  ACHIEVEMENTS: 'vsp_achievements',
};

// Check if localStorage is available
const isAvailable = (): boolean => typeof window !== 'undefined';

export const storage = {
  getBalance: (defaultValue = 50): number => {
    if (!isAvailable()) return defaultValue;
    const val = localStorage.getItem(KEYS.BALANCE);
    return val ? parseFloat(val) : defaultValue;
  },
  
  setBalance: (balance: number) => {
    if (!isAvailable()) return;
    localStorage.setItem(KEYS.BALANCE, balance.toString());
  },
  
  getTrades: (): Trade[] => {
    if (!isAvailable()) return [];
    const val = localStorage.getItem(KEYS.TRADES);
    return val ? JSON.parse(val) : [];
  },
  
  setTrades: (trades: Trade[]) => {
    if (!isAvailable()) return;
    localStorage.setItem(KEYS.TRADES, JSON.stringify(trades));
  },
  
  getLeaderboard: (): LeaderboardEntry[] => {
    if (!isAvailable()) {
      return [];
    }
    const val = localStorage.getItem(KEYS.LEADERBOARD);
    return val ? JSON.parse(val) : [
      { name: 'Vikash Singh', balance: 500, winRate: 85, winStreak: 12, date: new Date().toLocaleDateString() },
      { name: 'TradingBot Pro', balance: 250, winRate: 70, winStreak: 8, date: new Date().toLocaleDateString() },
      { name: 'WallStreet Bull', balance: 120, winRate: 60, winStreak: 4, date: new Date().toLocaleDateString() },
    ];
  },
  
  setLeaderboard: (entries: LeaderboardEntry[]) => {
    if (!isAvailable()) return;
    localStorage.setItem(KEYS.LEADERBOARD, JSON.stringify(entries));
  },
  
  getSoundEnabled: (defaultValue = true): boolean => {
    if (!isAvailable()) return defaultValue;
    const val = localStorage.getItem(KEYS.SOUND_ENABLED);
    return val ? val === 'true' : defaultValue;
  },
  
  setSoundEnabled: (enabled: boolean) => {
    if (!isAvailable()) return;
    localStorage.setItem(KEYS.SOUND_ENABLED, enabled.toString());
  },
  
  getDailyChallenge: (): DailyChallenge => {
    const defaultChallenge: DailyChallenge = {
      goal: 100,
      highestBalance: 50,
      badge: 'None',
      completed: false,
    };
    if (!isAvailable()) return defaultChallenge;
    const val = localStorage.getItem(KEYS.DAILY_CHALLENGE);
    return val ? JSON.parse(val) : defaultChallenge;
  },
  
  setDailyChallenge: (challenge: DailyChallenge) => {
    if (!isAvailable()) return;
    localStorage.setItem(KEYS.DAILY_CHALLENGE, JSON.stringify(challenge));
  },
  
  getCooldownStart: (): number | null => {
    if (!isAvailable()) return null;
    const val = localStorage.getItem(KEYS.COOLDOWN_START);
    return val ? parseInt(val) : null;
  },
  
  setCooldownStart: (timestamp: number | null) => {
    if (!isAvailable()) return;
    if (timestamp === null) {
      localStorage.removeItem(KEYS.COOLDOWN_START);
    } else {
      localStorage.setItem(KEYS.COOLDOWN_START, timestamp.toString());
    }
  },

  getHasFollowed: (): boolean => {
    if (!isAvailable()) return false;
    return localStorage.getItem(KEYS.HAS_FOLLOWED) === 'true';
  },

  setHasFollowed: (val: boolean) => {
    if (!isAvailable()) return;
    localStorage.setItem(KEYS.HAS_FOLLOWED, val.toString());
  },

  getAchievements: (): Achievement[] => {
    if (!isAvailable()) return [];
    const val = localStorage.getItem(KEYS.ACHIEVEMENTS);
    return val ? JSON.parse(val) : [];
  },

  setAchievements: (achievements: Achievement[]) => {
    if (!isAvailable()) return;
    localStorage.setItem(KEYS.ACHIEVEMENTS, JSON.stringify(achievements));
  }
};
