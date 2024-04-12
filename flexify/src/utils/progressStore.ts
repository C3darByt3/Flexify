import { create } from "zustand";

interface State {
  userProgress: {
    progressId: string;
    userId: string;
    workoutId: string;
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
    progressId: "",
    userId: "",
    workoutId: "",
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
