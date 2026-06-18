import { useGameStore } from '../store/gameStore';

export function useBalance() {
  const balance = useGameStore((state) => state.balance);
  const cooldownStart = useGameStore((state) => state.cooldownStart);
  const resetBalance = useGameStore((state) => state.resetBalance);
  const hasFollowedLinkedIn = useGameStore((state) => state.hasFollowedLinkedIn);
  const userName = useGameStore((state) => state.userName);
  const setUserName = useGameStore((state) => state.setUserName);

  return {
    balance,
    cooldownStart,
    resetBalance,
    hasFollowedLinkedIn,
    userName,
    setUserName,
  };
}
export default useBalance;
