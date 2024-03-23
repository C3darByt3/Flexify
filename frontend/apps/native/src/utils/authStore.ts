import { create } from "zustand";

interface State {
  isSignedIn: boolean;
}

interface Actions {
  updateIsSignedIn: (isSignedIn: State["isSignedIn"]) => void;
}

//global auth store
export const useAuthStore = create<State & Actions>((set) => ({
  isSignedIn: false,
  updateIsSignedIn: (boolean) => set(() => ({ isSignedIn: boolean })),
}));
