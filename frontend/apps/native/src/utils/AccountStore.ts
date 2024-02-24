import { create } from "zustand";

interface State {
  name: string;
  email: string;
  password: string;
}

interface Actions {
  updateName: (name: State["name"]) => void;
  updateEmail: (email: State["email"]) => void;
  updatePassword: (password: State["password"]) => void;
}

//global account store
export const useAccountStore = create<State & Actions>((set) => ({
  name: "",
  email: "",
  password: "",
  updateName: (name) => set(() => ({ name })),
  updateEmail: (email) => set(() => ({ email })),
  updatePassword: (password) => set(() => ({ password })),
}));
