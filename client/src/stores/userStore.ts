import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UserState {
  username: string;
  playerId: string;
  setUsername: (username: string) => void;
  setPlayerId: (id: string) => void;
  reset: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      username: '',
      playerId: '',
      setUsername: (username) => set({ username }),
      setPlayerId: (id) => set({ playerId: id }),
      reset: () => set({ username: '', playerId: '' }),
    }),
    {
      name: 'drawbattle-user',
    }
  )
);
