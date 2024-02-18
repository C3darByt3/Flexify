import { create } from "zustand";

interface State {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

interface Actions {
  updateFirstName: (firstName: State["firstName"]) => void;
  updateLastName: (lastName: State["lastName"]) => void;
  updateEmail: (email: State["email"]) => void;
  updatePassword: (password: State["password"]) => void;
}

//global account store
export const useAccountStore = create<State & Actions>((set) => ({
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  updateFirstName: (firstName) => set(() => ({ firstName })),
  updateLastName: (lastName) => set(() => ({ lastName })),
  updateEmail: (email) => set(() => ({ email })),
  updatePassword: (password) => set(() => ({ password })),
}));
