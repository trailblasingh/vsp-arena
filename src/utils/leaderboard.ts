import { LeaderboardEntry } from '../types/trading';

export function updateLeaderboard(
  currentLeaderboard: LeaderboardEntry[],
  newEntry: LeaderboardEntry
): LeaderboardEntry[] {
  const updated = [...currentLeaderboard];
  const existingIndex = updated.findIndex((e) => e.name === newEntry.name);

  if (existingIndex !== -1) {
    // Update if the new balance is higher, or if balance is equal but win rate / streak is higher
    const existing = updated[existingIndex];
    if (
      newEntry.balance > existing.balance ||
      (newEntry.balance === existing.balance && newEntry.winStreak > existing.winStreak)
    ) {
      updated[existingIndex] = newEntry;
    }
  } else {
    updated.push(newEntry);
  }

  // Sort by balance (descending), then win streak (descending), then win rate (descending)
  updated.sort((a, b) => b.balance - a.balance || b.winStreak - a.winStreak || b.winRate - a.winRate);

  // Keep top 5 entries
  return updated.slice(0, 5);
}
