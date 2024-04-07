import { create } from "zustand";

interface State {
  userProgress: {
    progressId: number;
    userId: number;
    workoutId: number;
    weight: number;
    height: number;
    caloriesLost: number;
  };
}

interface Actions {
  updateUserProgress: (partialProgress: Partial<State["userProgress"]>) => void;
}

//global progress store
export const useProgressStore = create<State & Actions>((set) => ({
  userProgress: {
    progressId: 0,
    userId: 0,
    workoutId: 0,
    weight: 0,
    height: 0,
    caloriesLost: 0,
  },
  updateUserProgress: (partialProgress) =>
    set((state) => ({
      userProgress: {
        ...state.userProgress,
        ...partialProgress,
      },
    })),
}));
